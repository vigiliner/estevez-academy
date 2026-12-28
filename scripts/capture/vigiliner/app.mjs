// What the capture runner (../capture.mjs) needs to know about Vigiliner. Same rules as Odoo:
// the person logs in, the write guard is on from the first request, and in production we only
// open URLs and tabs. Vigiliner keeps its data in Supabase, so the page's own read headers are
// remembered (never logged or saved) to read the masking list and find example records.
import { decideVigiliner, selfTestVigiliner } from './guard.mjs';
import { guardContext } from '../guard.mjs';
import { loadVigilinerData } from './collect.mjs';
import { installDemo, share } from './demo.mjs';
import { fakeSpeedReport, TRIP_UNIT } from './fake-trip.mjs';
import { EXPLORE, SHOTS } from './shots.mjs';

/** Edge Functions answered here with fictitious data: the request never leaves the browser. */
const FAKE_ANSWERS = { 'unit-speed-report': fakeSpeedReport };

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

/**
 * The fictitious trip names its unit like the selector of the same screen. It happens inside the
 * page and BEFORE the masking, so both end up with the same fictitious name.
 */
async function nameTripUnit(page) {
  await page.evaluate((marker) => {
    const chosen = document.querySelector('main [role="combobox"]')?.textContent.trim();
    if (!chosen) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node.nodeValue.includes(marker)) node.nodeValue = node.nodeValue.replace(marker, chosen);
    }
  }, TRIP_UNIT);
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
    extraImages: ['/storage/v1/object/'],
  },

  async prepare(context, origin, log) {
    const appOrigin = origin;
    const guard = await guardContext(context, {
      log,
      decide: (request) => decideVigiliner({ ...request, appOrigin }),
    });
    const rest = watchSupabaseReads(context);
    // Light theme, like the Odoo captures (and paper): Vigiliner remembers it in localStorage.
    // It starts dark and may save that over the preference before reading it, so in this browser
    // the dark value is never saved.
    await context.addInitScript(() => {
      const KEY = 'vigiliner_theme';
      const save = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        if (key !== KEY || value === 'light') save.call(this, key, value);
      };
      localStorage.setItem(KEY, 'light');
    });
    return { guard, rest, appOrigin, keep: new Set() };
  },

  async afterLogin(page, session) {
    const { guard, rest } = session;
    await waitForReads(page, rest);
    await selfTestVigiliner(page, guard, rest.base);
    // The company whose people the captures show, and how much of the fleet stays: it depends on
    // the installation, so the real totals cannot be worked out from this public repo.
    session.companyId = await findRow(page, { table: 'companies', order: 'created_at.asc' }, rest);
    session.part = 0.09 + share(session.companyId) * 0.05;
    session.usersPart = 0.4 + share(`${session.companyId}·users`) * 0.25;
  },

  async beforeScreen(page, shot, session) {
    const { appOrigin, part, usersPart, keep, companyId, story } = session;
    const { role, platform } = shot;
    const demo = { appOrigin, part, usersPart, keep, companyId, role, story, platform };
    session.demo = await installDemo(page, demo);
  },

  async find(page, query, session) {
    const { rest, keep, companyId } = session;
    const { story, ...asked } = query;
    if (story) asked.filter += `&company_id=eq.${companyId}`;
    const id = await findRow(page, asked, rest);
    if (id && query.table === 'units') keep.add(id);
    if (story) session.story = id;
    return id;
  },
  modelOf: (query) => query.table,
  async loadData(page, { rest, demo, story }) {
    await demo.freeze();
    if (await page.locator('html.dark').count())
      throw new Error('la pantalla salió en tema oscuro');
    await nameTripUnit(page);
    return loadVigilinerData(page, rest, story);
  },

  /** Answers one Edge Function with fictitious data. The guard keeps blocking all of them. */
  async fakeData(page, name, log) {
    const answer = FAKE_ANSWERS[name];
    if (!answer) throw new Error(`No hay datos ficticios para «${name}».`);
    await page.route(`**/functions/v1/${name}`, async (route) => {
      const request = route.request();
      const headers = {
        'access-control-allow-origin': new URL(page.url()).origin,
        'access-control-allow-headers': '*, authorization, apikey, content-type, x-client-info',
      };
      if (request.method() !== 'POST') return route.fulfill({ status: 204, headers });
      log(`  datos ficticios en ${name} (no se envía)`);
      return route.fulfill({ headers, json: answer(request.postDataJSON()) });
    });
  },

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
