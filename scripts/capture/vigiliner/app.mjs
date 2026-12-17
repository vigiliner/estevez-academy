// What the capture runner (../capture.mjs) needs to know about Vigiliner. Same rules as Odoo:
// the person logs in, the write guard is on from the first request, and in production we only
// open URLs and tabs. Vigiliner keeps its data in Supabase, so the page's own read headers are
// remembered (never logged or saved) to read the masking list and find example records.
import { decideVigiliner, selfTestVigiliner } from './guard.mjs';
import { guardContext } from '../guard.mjs';
import { loadVigilinerData } from './collect.mjs';
import { EXPLORE, SHOTS } from './shots.mjs';

/** Labels, column headers, tabs and the menu: interface text, never a client's data. */
const INTERFACE_TEXT = 'thead th, label, aside nav, [role="tablist"]';

/**
 * Finds an example record INSIDE the browser (its id only):
 *   { table: 'units', filter: 'deleted_at=is.null&status=eq.active', order: 'updated_at.desc' }
 */
async function findRow(page, { table, filter, order }, rest) {
  return page.evaluate(
    async ({ table, filter, order, rest }) => {
      const query = [`select=id`, filter, `order=${order ?? 'updated_at.desc'}`, 'limit=1'];
      const res = await fetch(`${rest.base}/rest/v1/${table}?${query.filter(Boolean).join('&')}`, {
        headers: rest.headers,
      });
      if (!res.ok) return null;
      return (await res.json())[0]?.id ?? null;
    },
    { table, filter, order, rest },
  );
}

/** Remembers the headers of the page's own Supabase reads (they carry the session). */
function watchSupabaseReads(context) {
  const rest = { base: null, headers: null };
  context.on('request', (request) => {
    const url = new URL(request.url());
    const headers = request.headers();
    if (!url.pathname.startsWith('/rest/v1/') || !headers.apikey || !headers.authorization) return;
    rest.base = url.origin;
    rest.headers = { apikey: headers.apikey, authorization: headers.authorization };
  });
  return rest;
}

async function waitForReads(page, rest) {
  for (let i = 0; i < 60 && !rest.base; i++) await page.waitForTimeout(500);
  if (!rest.base)
    throw new Error('La página no hizo ninguna lectura de datos tras iniciar sesión.');
}

export const vigilinerApp = {
  name: 'Vigiliner',
  envVar: 'VIGILINER_URL',
  shots: SHOTS,
  explore: EXPLORE,
  startPath: '/app',
  isLoginPage: (url) => new URL(url).pathname.startsWith('/auth/'),
  readySelector: 'main',
  busySelector: '.animate-spin, [aria-busy="true"]',
  /** The only click allowed: a tab (`[role="tab"]` with its exact text). */
  tab: { rule: /^\[role="tab"\]:has-text\("[^"]+"\)$/, scope: 'main' },
  blankPath: '/robots.txt',
  hiddenAlways: '',
  maskOptions: {
    interfaceText: INTERFACE_TEXT,
    // Photos of drivers, users and units, and company logos: all come from Supabase Storage.
    extraImages: [String.raw`/storage/v1/object/`],
  },

  async prepare(context, origin, log) {
    const appOrigin = origin;
    const guard = await guardContext(context, {
      log,
      decide: (request) => decideVigiliner({ ...request, appOrigin }),
    });
    const rest = watchSupabaseReads(context);
    // Light theme, like the Odoo captures (and paper): Vigiliner remembers it in localStorage.
    await context.addInitScript(() => localStorage.setItem('vigiliner_theme', 'light'));
    return { guard, rest };
  },

  async afterLogin(page, { guard, rest }) {
    await waitForReads(page, rest);
    await selfTestVigiliner(page, guard, rest.base);
  },

  find: (page, query, { rest }) => findRow(page, query, rest),
  modelOf: (query) => query.table,
  loadData: (page, { rest }) => loadVigilinerData(page, rest),

  outline: {
    titles: 'h1, h2, h3, h4, [role="dialog"] h2',
    buttons: 'button, a[role="button"], [role="menuitem"]',
    tabs: '[role="tab"]',
    labels: 'label, th',
    fields: '[name]',
    menus: 'aside nav a, aside nav button',
    body: 'main',
  },
};
