// Genera public/og-image.png (1200×630): la tarjeta que muestran WhatsApp, Teams, Slack, etc. al
// pegar un enlace del Academy. Mismo lenguaje que el hero "Facetas" del inicio: noche azul, mosaico
// de triángulos y el logo. Volver a correrlo solo si cambia el logo o el texto:
//   node scripts/og-image.mjs
import sharp from 'sharp';

const W = 1200;
const H = 630;

// Triangle mosaic (alternating up/down), brighter toward the logo on the right.
const SIDE = 90;
const ROW = SIDE * 0.866;
let facets = '';
for (let row = -1; row * ROW < H + ROW; row++) {
  for (let col = -1; col * (SIDE / 2) < W + SIDE; col++) {
    const x = col * (SIDE / 2);
    const y = row * ROW;
    const up = (row + col) % 2 === 0;
    const points = up
      ? `${x},${y + ROW} ${x + SIDE / 2},${y} ${x + SIDE},${y + ROW}`
      : `${x},${y} ${x + SIDE},${y} ${x + SIDE / 2},${y + ROW}`;
    // Deterministic "random" so every run gives the same picture.
    const seed = Math.abs(Math.sin(row * 12.9898 + col * 78.233) * 43758.5453) % 1;
    const toRight = Math.max(0, (x - 450) / (W - 450));
    const opacity = (0.02 + seed * 0.07 + toRight * 0.12).toFixed(3);
    facets += `<polygon points="${points}" fill="#7cc7ee" fill-opacity="${opacity}"/>`;
  }
}

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b3a6e"/>
      <stop offset="0.55" stop-color="#071a33"/>
      <stop offset="1" stop-color="#030712"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.78" cy="0.48" r="0.42">
      <stop offset="0" stop-color="#1b9ad6" stop-opacity="0.45"/>
      <stop offset="1" stop-color="#1b9ad6" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  ${facets}
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="80" y="150" width="72" height="6" rx="3" fill="#f59e0b"/>
  <text x="80" y="240" font-family="Segoe UI, Arial, sans-serif" font-size="76" font-weight="700" fill="#f3f7fb">Estevez <tspan fill="#60b8ea">Academy</tspan></text>
  <text x="80" y="310" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#b4c6d9">Aprende a usar las herramientas</text>
  <text x="80" y="356" font-family="Segoe UI, Arial, sans-serif" font-size="34" fill="#b4c6d9">de Estevez.Jor, paso a paso.</text>
  <g font-family="Segoe UI, Arial, sans-serif" font-size="24" font-weight="600" fill="#f3f7fb">
    <rect x="80" y="420" width="166" height="48" rx="24" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.25"/>
    <text x="163" y="452" text-anchor="middle">Vigiliner</text>
    <rect x="262" y="420" width="166" height="48" rx="24" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.25"/>
    <text x="345" y="452" text-anchor="middle">Odoo ERP</text>
  </g>
  <text x="80" y="548" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#7f9bb5">Manuales por rol · Guías paso a paso · Capturas reales</text>
</svg>`;

const LOGO_WIDTH = 330;
const logo = await sharp('public/logo.png').resize({ width: LOGO_WIDTH }).toBuffer();
const logoMeta = await sharp(logo).metadata();

await sharp(Buffer.from(svg))
  .composite([
    {
      input: logo,
      left: Math.round(W * 0.78 - LOGO_WIDTH / 2),
      top: Math.round(H * 0.48 - (logoMeta.height ?? 0) / 2),
    },
  ])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile('public/og-image.png');

console.log('public/og-image.png listo');
