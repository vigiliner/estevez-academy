// Verifies that every screenshot referenced in the content (`src: '...'` in the product data)
// exists in public/. Runs in CI before the build, so a mistyped path stops the deploy instead of
// publishing a broken image. Usage: npm run check:images
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DATA_DIR = 'src/app/features/products/data';
const IMAGE_SRC = /\bsrc:\s*'([^']+\.(?:png|jpe?g|webp|gif|svg))'/g;

const missing = [];
let checked = 0;
for (const file of readdirSync(DATA_DIR).filter((name) => name.endsWith('.ts'))) {
  const source = readFileSync(join(DATA_DIR, file), 'utf8');
  for (const [, src] of source.matchAll(IMAGE_SRC)) {
    checked++;
    if (!existsSync(join('public', src))) {
      missing.push(`${file}: public/${src}`);
    }
  }
}

if (missing.length) {
  console.error(`Faltan ${missing.length} imagen(es) en public/:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log(`OK: las ${checked} capturas referenciadas existen en public/.`);
