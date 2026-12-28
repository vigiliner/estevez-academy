// What the capture runner (capture.mjs) needs to know about Odoo: how to log in, which guard to
// install, how to find an example record and what a screen's labels are. The rules are the same
// for every app: only menus, tabs and URLs, and the write guard on from the first request.
import { installGuard, selfTest } from './guard.mjs';
import { loadPeople } from './mask.mjs';
import { EXPLORE, SHOTS } from './shots.mjs';

/**
 * Every figure of a dashboard answer, replaced by a fictitious one: each number is multiplied by
 * its own factor (0.35–0.85, fixed per position, so a capture can be repeated identically).
 * Record ids, dates, labels, the period and domains are kept, so the screen still works.
 */
export function fakeFigures(value, path = '') {
  const KEEP = /(^|\.)(id|ids|[a-z_]+_ids|months|domain|key|days|birthday_month)$/;
  if (Array.isArray(value)) return value.map((item, i) => fakeFigures(item, `${path}[${i}]`));
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => {
        const at = path ? `${path}.${key}` : key;
        return [key, KEEP.test(at) ? item : fakeFigures(item, at)];
      }),
    );
  }
  if (typeof value !== 'number' || value === 0) return value;
  let hash = 7;
  for (const ch of path) hash = (hash * 31 + ch.codePointAt(0)) % 1000;
  const fake = value * (0.35 + (hash / 1000) * 0.5);
  return Number.isInteger(value)
    ? Math.round(fake) || Math.sign(value)
    : Math.round(fake * 10) / 10;
}

/**
 * Finds an example record INSIDE the browser (ids only, nobody sees whose it is). `$uid` in the
 * domain is replaced with the logged-in user's id.
 *   { model: 'hr.leave', domain: [['state', '=', 'validate1']], order: 'id desc' }
 */
async function findRecord(page, { model, domain, order }) {
  return page.evaluate(
    async ({ model, domain, order }) => {
      const post = async (url, params) => {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ jsonrpc: '2.0', method: 'call', params }),
        });
        return (await res.json()).result;
      };
      const info = await post('/web/session/get_session_info', {});
      const resolved = JSON.parse(JSON.stringify(domain).replaceAll('"$uid"', String(info.uid)));
      const ids = await post(`/web/dataset/call_kw/${model}/search`, {
        model,
        method: 'search',
        args: [resolved],
        kwargs: { limit: 1, order: order ?? 'id desc' },
      });
      return ids?.[0] ?? null;
    },
    { model, domain, order },
  );
}

export const odooApp = {
  name: 'Odoo',
  envVar: 'ODOO_URL',
  shots: SHOTS,
  explore: EXPLORE,
  startPath: '/odoo',
  isLoginPage: (url) => new URL(url).pathname.startsWith('/web/login'),
  readySelector: '.o_main_navbar',
  busySelector: '.o_loading_indicator, .o_blockUI',
  /** The only click allowed: a form TAB (`.nav-link` of a notebook). */
  tab: { rule: /^\.nav-link:has-text\("[^"]+"\)$/, scope: '.o_notebook' },
  // The search runs inside the page with relative URLs: a light static page of Odoo's origin.
  blankPath: '/robots.txt',
  // The floating "Asistente IA" button is not part of the screen being documented.
  hiddenAlways: '[class*="o_ai_assistant"]',
  maskOptions: {},

  async prepare(context, origin, log) {
    const guard = await installGuard(context, { odooOrigin: origin, log });
    await context.addCookies([
      { name: 'color_scheme', value: 'light', domain: new URL(origin).hostname, path: '/' },
    ]);
    return { guard };
  },

  async afterLogin(page, { guard }) {
    await selfTest(page, guard);
  },

  find: (page, query) => findRecord(page, query),
  modelOf: (query) => query.model,
  loadData: (page) => loadPeople(page),

  /** Company figures of a dashboard: the answer of this READ method becomes fictitious. */
  async fakeData(page, method, log) {
    await page.route(`**/web/dataset/call_kw/*/${method}`, async (route) => {
      const response = await route.fetch();
      const json = await response.json();
      if (json.result) json.result = fakeFigures(json.result);
      log(`  cifras ficticias en ${method}`);
      await route.fulfill({ response, json });
    });
  },

  outline: {
    titles: '.o_breadcrumb, .modal-title, h1, h2, h3, h4, h5',
    buttons: 'button, a.btn, .btn, .dropdown-item',
    tabs: '.nav-link, [role=tab]',
    labels: '.o_form_label, label, th, .o_td_label',
    fields: '.o_field_widget[name], .o_field_cell[name]',
    menus: '.o_menu_sections a, .o_menu_sections button',
    body: '.o_action_manager',
  },
};
