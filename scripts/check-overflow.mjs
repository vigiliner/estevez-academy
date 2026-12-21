// Detector de desbordes y responsive del Academy.
//
// Recorre todas las páginas en 5 tamaños de pantalla (de móvil a 1920 px), en modo claro y oscuro,
// simulando a alguien que ya leyó todo (palomitas en el sidebar), y reporta:
//  - el documento más alto o ancho que la ventana (el shell debe medir exactamente la pantalla)
//  - scroll horizontal dentro del contenido principal
//  - espacio vacío al final del sidebar
//  - elementos visibles que se salen por los costados
//
// Uso (con el servidor de desarrollo levantado), mediante el runner de navegador de Claude Code:
//   node <skill browser-automation>/browser.mjs http://localhost:4200/ --timeout 600000
//     --script scripts/check-overflow.mjs
// Devuelve { checked, problems }: problems vacío = sin desbordes.
const SLUGS = [
  'vigiliner-monitoreo',
  'vigiliner-taller',
  'odoo-reclutamiento',
  'odoo-empleados',
  'odoo-asistencia',
  'odoo-tiempo-personal',
];
const ROUTES = [
  '/',
  '/productos',
  '/productos/odoo-erp',
  '/productos/vigiliner',
  ...SLUGS.flatMap((s) => [`/productos/${s}`, `/productos/${s}/manual`]),
];
const SIZES = [
  { name: 'wide', width: 1920, height: 1080 },
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 720 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];

/** Revisa la página actual. Corre dentro del navegador: solo puede usar sus propias funciones. */
function findOverflows() {
  const doc = document.scrollingElement;
  const main = document.getElementById('main-content');

  const checkDocument = () => {
    const out = [];
    if (doc.scrollHeight > innerHeight + 1)
      out.push(`documento más alto que la ventana (+${doc.scrollHeight - innerHeight}px)`);
    if (doc.scrollWidth > innerWidth + 1)
      out.push(`documento más ancho que la ventana (+${doc.scrollWidth - innerWidth}px)`);
    if (main.scrollWidth > main.clientWidth + 1)
      out.push(`main con scroll horizontal (+${main.scrollWidth - main.clientWidth}px)`);
    return out;
  };

  const isScreenReaderOnly = (el, cs) =>
    cs.position === 'absolute' &&
    (cs.getPropertyValue('clip') !== 'auto' || el.classList.contains('sr-only'));
  const takesSpace = (el) => {
    if (el.closest('[inert]')) return false;
    const cs = getComputedStyle(el);
    if (isScreenReaderOnly(el, cs)) return false;
    return el.offsetParent !== null || cs.position === 'fixed';
  };
  const checkSidebar = () => {
    const nav = document.getElementById('app-sidebar-nav');
    if (!nav?.offsetParent) return [];
    // Altura real del contenido visible del nav
    const navTop = nav.getBoundingClientRect().top - nav.scrollTop;
    let bottom = 0;
    for (const el of nav.querySelectorAll('*')) {
      if (!takesSpace(el)) continue;
      const r = el.getBoundingClientRect();
      if (r.height > 0) bottom = Math.max(bottom, r.bottom - navTop);
    }
    const padding = Number.parseFloat(getComputedStyle(nav).paddingBottom);
    const extra = nav.scrollHeight - Math.max(nav.clientHeight, bottom + padding);
    return extra > 4 ? [`sidebar con ${Math.round(extra)}px vacíos al final`] : [];
  };

  // Contenido visible que se sale horizontalmente de main
  const mainRect = main.getBoundingClientRect();
  const sticksOut = (el) => {
    if (getComputedStyle(el).visibility === 'hidden') return false;
    if (el.closest('.overflow-x-auto, .overflow-hidden, [inert], .glossary-tip')) return false;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) return false;
    return r.right > mainRect.right + 1 || r.left < mainRect.left - 1;
  };
  const checkSides = () => {
    const offenders = new Set(
      [...main.querySelectorAll('*')]
        .filter(sticksOut)
        .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join('.')}`),
    );
    if (!offenders.size) return [];
    return ['se sale por el costado: ' + [...offenders].slice(0, 4).join(' | ')];
  };

  return [...checkDocument(), ...checkSidebar(), ...checkSides()];
}

export default async function run(page) {
  // Same server the runner opened (any port), keeping the base href if there is one.
  const BASE = new URL(page.url()).origin;
  const problems = [];
  for (const size of SIZES) {
    await page.setViewportSize({ width: size.width, height: size.height });
    for (const route of ROUTES) {
      await page.goto(BASE + route);
      await page.waitForSelector('#main-content');
      // Simula a alguien que ya leyó todo (palomitas en todos los grupos)
      await page.evaluate(() => {
        const keys = [...document.querySelectorAll('#app-sidebar-nav a[href*="#"]')].map((a) => {
          const u = new URL(a.href);
          return u.pathname + u.hash;
        });
        if (keys.length && !localStorage.getItem('qa-seeded-' + location.pathname)) {
          const prev = JSON.parse(localStorage.getItem('estevez-academy-read-sections') ?? '[]');
          localStorage.setItem(
            'estevez-academy-read-sections',
            JSON.stringify([...new Set([...prev, ...keys])]),
          );
          localStorage.setItem('qa-seeded-' + location.pathname, '1');
        }
      });
      await page.reload();
      await page.waitForSelector('#main-content');
      await page.waitForTimeout(1200);
      for (const dark of [false, true]) {
        await page.evaluate((d) => document.documentElement.classList.toggle('dark', d), dark);
        await page.waitForTimeout(150);
        const found = await page.evaluate(findOverflows);
        for (const f of found) problems.push(`${size.name}${dark ? '·dark' : ''} ${route}: ${f}`);
      }
    }
  }
  return { checked: ROUTES.length * SIZES.length * 2, problems: [...new Set(problems)] };
}
