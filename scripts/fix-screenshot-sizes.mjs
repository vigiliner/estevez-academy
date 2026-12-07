// Writes the real width/height of every WebP screenshot into the content files, so nobody types
// sizes by hand after a new capture run. Only touches `width`/`height` right after a `.webp` src.
// Usage: npm run fix:image-sizes   (then `npm run check:images` must pass)
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';

const DATA_DIR = 'src/app/features/products/data';

function tsFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return tsFiles(path);
    return entry.name.endsWith('.ts') && !entry.name.endsWith('.spec.ts') ? [path] : [];
  });
}

let changed = 0;
for (const file of tsFiles(DATA_DIR)) {
  const source = readFileSync(file, 'utf8');
  let out = '';
  let last = 0;
  for (const match of source.matchAll(/\bsrc:\s*'([^']+\.webp)'/g)) {
    const path = join('public', match[1]);
    if (!existsSync(path)) continue;
    const { width, height } = await sharp(path).metadata();
    const start = match.index + match[0].length;
    // The rest of this screenshot object: up to the next `src:` or 400 characters.
    const next = source.indexOf('src:', start);
    const end = Math.min(next === -1 ? source.length : next, start + 400);
    const body = source
      .slice(start, end)
      .replace(/\bwidth:\s*\d+/, `width: ${width}`)
      .replace(/\bheight:\s*\d+/, `height: ${height}`);
    out += source.slice(last, start) + body;
    last = end;
  }
  out += source.slice(last);
  if (out !== source) {
    writeFileSync(file, out);
    changed++;
    console.log(`Medidas actualizadas en ${file}`);
  }
}
console.log(changed ? `${changed} archivo(s) actualizados.` : 'Todas las medidas ya coinciden.');
