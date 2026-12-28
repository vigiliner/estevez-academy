// Checks every screenshot referenced in the product content (`src: '...'` under
// src/app/features/products/data, subfolders included). Runs in CI before the build, so a broken
// image stops the deploy instead of being published. Usage: npm run check:images
//
// For each screenshot it verifies that:
//  - the file exists in public/;
//  - the declared `width`/`height` match the real file (otherwise the frame reserves the wrong
//    space and the markers, placed in %, point at the wrong spot);
//  - with `hiDpi: true`, the `@2x` copy exists and is exactly twice the size;
//  - new captures (.webp) stay within the weight budget: 1x ≤ 120 KB, 2x ≤ 300 KB.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const DATA_DIR = 'src/app/features/products/data';
const IMAGE = /\.(?:png|jpe?g|webp|gif|svg)$/;
const BUDGET_KB = { '1x': 120, '2x': 300 };

/** Every `.ts` file under `dir`, recursively. */
function tsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : [];
  });
}

/**
 * Screenshot objects in a content file: `{ src: '…', width: N, height: N, … hiDpi: true }`. Reads
 * the object literal text that follows each image `src` up to its closing brace.
 */
function screenshotsIn(source) {
  const found = [];
  const folders = new Map(
    [...source.matchAll(/^const (\w+) = '([^']+)';/gm)].map(([, name, path]) => [name, path]),
  );
  for (const match of source.matchAll(/\bsrc:\s*(?:'([^']+)'|`([^`]+)`)/g)) {
    // `${AS}/rh/01-tablero.webp`: the folder is a constant of the same file. An unknown one stays
    // as written, so the capture is reported as missing instead of being skipped.
    const src = (match[1] ?? match[2]).replaceAll(
      /\$\{(\w+)\}/g,
      (written, name) => folders.get(name) ?? written,
    );
    if (!IMAGE.test(src)) continue;
    const rest = source.slice(match.index, match.index + 1500);
    const end = findObjectEnd(rest);
    const body = rest.slice(0, end);
    const number = (key) => Number(body.match(new RegExp(String.raw`\b${key}:\s*(\d+)`))?.[1]);
    found.push({
      src,
      width: number('width'),
      height: number('height'),
      hiDpi: /\bhiDpi:\s*true\b/.test(body),
    });
  }
  return found;
}

/** Index of the `}` that closes the object the text starts inside of. */
function findObjectEnd(text) {
  let depth = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === '{' || text[i] === '[') depth++;
    if (text[i] === '}' || text[i] === ']') {
      if (depth === 0) return i;
      depth--;
    }
  }
  return text.length;
}

const kb = (path) => Math.round(statSync(path).size / 1024);
const twoX = (src) => src.replace(/(\.[a-z0-9]+)$/i, '@2x$1');

const problems = [];
let checked = 0;

for (const file of tsFiles(DATA_DIR)) {
  for (const shot of screenshotsIn(readFileSync(file, 'utf8'))) {
    checked++;
    const where = `${file.replaceAll('\\', '/')}: ${shot.src}`;
    const path = join('public', shot.src);
    if (!existsSync(path)) {
      problems.push(`${where} → no existe en public/`);
      continue;
    }
    if (shot.src.endsWith('.svg')) continue;

    const meta = await sharp(path).metadata();
    if (shot.width && shot.height && (meta.width !== shot.width || meta.height !== shot.height)) {
      problems.push(
        `${where} → declara ${shot.width}×${shot.height} pero el archivo mide ${meta.width}×${meta.height}`,
      );
    }
    if (shot.src.endsWith('.webp') && kb(path) > BUDGET_KB['1x']) {
      problems.push(`${where} → pesa ${kb(path)} KB (máximo ${BUDGET_KB['1x']} KB)`);
    }

    if (shot.hiDpi) {
      const path2x = join('public', twoX(shot.src));
      if (!existsSync(path2x)) {
        problems.push(`${where} → tiene hiDpi pero falta ${twoX(shot.src)}`);
        continue;
      }
      const meta2x = await sharp(path2x).metadata();
      if (meta2x.width !== meta.width * 2 || meta2x.height !== meta.height * 2) {
        problems.push(
          `${where} → la copia @2x mide ${meta2x.width}×${meta2x.height}; debería medir ${meta.width * 2}×${meta.height * 2}`,
        );
      }
      if (kb(path2x) > BUDGET_KB['2x']) {
        problems.push(
          `${where} → la copia @2x pesa ${kb(path2x)} KB (máximo ${BUDGET_KB['2x']} KB)`,
        );
      }
    }
  }
}

if (problems.length) {
  console.error(`Hay ${problems.length} problema(s) con las capturas:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: ${checked} capturas revisadas (existen, medidas correctas, 2x y peso).`);
