// Screenshot runner for the Odoo manuals, against PRODUCTION, read-only.
//
//   ODOO_URL=… node scripts/capture/capture.mjs --only tp-empleado-01   one capture (or a comma list)
//   node scripts/capture/capture.mjs                            every capture in shots.mjs
//   node scripts/capture/capture.mjs --keep-session             keep the session for the next run
//   node scripts/capture/capture.mjs --logout                   delete a kept session and exit
//
// What it does:
//  1. Opens a visible Chromium (1440×900 at 2x, Spanish, light theme) with the WRITE GUARD on.
//  2. The person logs in with their own user in that window. Nobody else sees the password.
//  3. Self-test of the guard (a harmless `write` must be cut). If it is not cut, it stops.
//  4. For each capture: opens the screen, masks personal data, verifies nothing real is left,
//     captures, verifies again, and only then saves:
//       - master PNG (2880 px) OUTSIDE the repo: ~/Documents/estevez-academy-capturas/maestros
//       - public/<out>.webp (1440 px) and public/<out>@2x.webp (2880 px) inside the repo.
//  5. Deletes the session file (unless --keep-session).
// Every request decision and step goes to ~/Documents/estevez-academy-capturas/capture-log.txt
// (paths and ORM methods only — never data).
import { appendFileSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { installGuard, selfTest } from './guard.mjs';
import { loadPeople, maskPage, verifyPage } from './mask.mjs';
import { EXPLORE, SHOTS } from './shots.mjs';

// The Odoo address comes from the environment, so it is not published in this (public) repo:
//   ODOO_URL=https://<odoo> node scripts/capture/capture.mjs --only <id>
const withoutTrailingSlash = (url) =>
  url?.endsWith('/') ? withoutTrailingSlash(url.slice(0, -1)) : url;
const ODOO = withoutTrailingSlash(process.env.ODOO_URL);
if (!ODOO) {
  console.error(
    'Falta la variable ODOO_URL con la dirección de Odoo (p. ej. https://mi-odoo.com).',
  );
  process.exit(1);
}
const OUT_DIR = process.env.CAPTURE_DIR ?? join(homedir(), 'Documents', 'estevez-academy-capturas');
const MASTERS = join(OUT_DIR, 'maestros');
const LOG = join(OUT_DIR, 'capture-log.txt');
const SESSION = join(tmpdir(), 'estevez-academy-capture', 'session.json');
const BUDGET_KB = { '1x': 120, '2x': 300 };

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};

mkdirSync(MASTERS, { recursive: true });
const log = (line) => {
  appendFileSync(LOG, `${new Date().toISOString()} ${line}\n`);
  console.log(line);
};

if (flag('--logout')) {
  rmSync(SESSION, { force: true });
  console.log('Sesión borrada.');
  process.exit(0);
}

const only = option('--only')?.split(',');
// --explore: the exploration list, always as drafts (never written to public/).
const POOL = flag('--explore') ? EXPLORE : SHOTS;
const shots = only ? POOL.filter((shot) => only.includes(shot.id)) : POOL;
if (!shots.length) {
  console.error(`No hay capturas con id ${only}. Ids: ${POOL.map((s) => s.id).join(', ')}`);
  process.exit(1);
}

const DRAFT = flag('--draft') || flag('--explore');

/** Lets Odoo finish loading (network quiet and no spinner). */
async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  await page
    .waitForFunction(() => !document.querySelector('.o_loading_indicator, .o_blockUI'), null, {
      timeout: 15_000,
    })
    .catch(() => {});
  await page.waitForTimeout(400);
}

/**
 * PRODUCTION RULE (2026-12-03): in production we only navigate menus, tabs and URLs, and open
 * records read-only. The only click allowed is on a form TAB (`.nav-link` of a notebook). No
 * buttons — not even the ones that "only open a dialog" —, no toggles, no typing. Anything else
 * stops the run before touching Odoo. The write guard stays as the safety net, not as permission.
 */
const TAB = /^\.nav-link:has-text\("[^"]+"\)$/;

/**
 * One step to prepare the screen.
 *   { click: '.nav-link:has-text("Vacaciones")' } (tabs only) · { waitFor: selector }
 *   { scroll: selector } · { wait: ms }
 */
async function runAction(page, action) {
  if (action.fill || action.press) {
    throw new Error('Regla de producción: no se escribe ni se teclea en Odoo.');
  }
  if (action.click) {
    if (!TAB.test(action.click)) {
      throw new Error(
        `Regla de producción: solo se permiten clics en pestañas, no en «${action.click}».`,
      );
    }
    await page.locator(`.o_notebook ${action.click}`).first().click();
  }
  if (action.waitFor)
    await page.locator(action.waitFor).first().waitFor({ state: 'visible', timeout: 30_000 });
  if (action.scroll) await page.locator(action.scroll).first().scrollIntoViewIfNeeded();
  if (action.wait) await page.waitForTimeout(action.wait);
  await settle(page);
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

/** The screen's visible labels (already masked): to write the manual with the exact names. */
async function outlinePage(page) {
  return page.evaluate(() => {
    const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    const text = (el) => (el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 90);
    const list = (selector) =>
      [
        ...new Set(
          [...document.querySelectorAll(selector)].filter(visible).map(text).filter(Boolean),
        ),
      ].slice(0, 80);
    return {
      titles: list('.o_breadcrumb, .modal-title, h1, h2, h3, h4, h5'),
      buttons: list('button, a.btn, .btn, .dropdown-item'),
      tabs: list('.nav-link, [role=tab]'),
      labels: list('.o_form_label, label, th, .o_td_label'),
      fields: [
        ...new Set(
          [...document.querySelectorAll('.o_field_widget[name], .o_field_cell[name]')]
            .filter(visible)
            .map((el) => el.getAttribute('name')),
        ),
      ].slice(0, 80),
      menus: list('.o_menu_sections a, .o_menu_sections button'),
      body: text(document.querySelector('.o_action_manager') ?? document.body).slice(0, 4000),
    };
  });
}

/**
 * Every figure of a dashboard answer, replaced by a fictitious one: each number is multiplied by
 * its own factor (0.35–0.85, fixed per position, so a capture can be repeated identically).
 * Record ids, dates, labels, the period and domains are kept, so the screen still works.
 */
function fakeFigures(value, path = '') {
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

/** Writes a WebP within budget, lowering quality step by step if needed. */
async function writeWebp(png, width, path, budgetKb) {
  for (let quality = 86; quality >= 60; quality -= 4) {
    const buffer = await sharp(png).resize({ width }).webp({ quality, effort: 6 }).toBuffer();
    if (buffer.length / 1024 <= budgetKb || quality <= 62) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, buffer);
      return { kb: Math.round(buffer.length / 1024), quality };
    }
  }
}

log(`--- Corrida: ${shots.map((s) => s.id).join(', ')}`);
const browser = await chromium.launch({ headless: false });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  locale: 'es-MX',
  timezoneId: 'America/Mexico_City',
  colorScheme: 'light',
  storageState: existsSync(SESSION) ? SESSION : undefined,
});
const guard = await installGuard(context, { odooOrigin: ODOO, log });
await context.addCookies([
  { name: 'color_scheme', value: 'light', domain: new URL(ODOO).hostname, path: '/' },
]);

const page = await context.newPage();
let saved = 0;
try {
  await page.goto(`${ODOO}/odoo`);
  if (new URL(page.url()).pathname.startsWith('/web/login')) {
    log('>>> Inicia sesión en la ventana de Chromium que se abrió (tienes 10 minutos).');
    await page.waitForURL((url) => !url.pathname.startsWith('/web/login'), { timeout: 600_000 });
  }
  await page.waitForSelector('.o_main_navbar', { timeout: 120_000 });
  guard.lock();
  await selfTest(page, guard);
  log('Guard: prueba superada (el write de prueba se cortó antes de salir).');

  if (flag('--keep-session')) {
    mkdirSync(dirname(SESSION), { recursive: true });
    await context.storageState({ path: SESSION });
  }

  for (const shot of shots) {
    log(`Captura ${shot.id}: ${shot.url}`);
    const blockedBefore = guard.blocked.length;
    // Each capture in its own browser tab, closed WITHOUT running Odoo's "leave page" handlers:
    // Odoo never gets the chance to autosave a screen we looked at.
    const page = await context.newPage();
    try {
      await page.setViewportSize(shot.viewport ?? { width: 1440, height: 900 });
      let url = shot.url;
      if (shot.find) {
        // The search runs inside the page with relative URLs: the new tab must be on Odoo's origin
        // first (a light static page, no Odoo screen opens).
        await page.goto(`${ODOO}/robots.txt`);
        // `find` may be a list: the ideal example first, then plan B, C…
        let id = null;
        for (const query of [shot.find].flat()) {
          id = await findRecord(page, query);
          if (id) break;
        }
        if (!id)
          throw new Error(`no hay ningún registro de ejemplo para ${[shot.find].flat()[0].model}`);
        url = url.replace(':id', String(id));
      }
      if (shot.fakeData) {
        // Company figures (headcount, turnover…) are not personal, but the site is public: the
        // answer of this READ method is replaced by fictitious figures before the page sees it.
        await page.route(`**/web/dataset/call_kw/*/${shot.fakeData}`, async (route) => {
          const response = await route.fetch();
          const json = await response.json();
          if (json.result) json.result = fakeFigures(json.result);
          log(`  cifras ficticias en ${shot.fakeData}`);
          await route.fulfill({ response, json });
        });
      }
      await page.goto(`${ODOO}${url}`);
      await page.waitForSelector(shot.waitFor, { state: 'visible', timeout: 60_000 });
      await settle(page);
      for (const action of shot.actions ?? []) await runAction(page, action);
      await page.addStyleTag({
        content:
          '*{caret-color:transparent!important;animation:none!important;transition:none!important}' +
          // The floating "Asistente IA" button is not part of the screen being documented.
          '[class*="o_ai_assistant"]{display:none!important}' +
          // `hide`: things that must not be in the picture (the map of where someone checked in).
          (shot.hide ? `${shot.hide.join(',')}{visibility:hidden!important}` : ''),
      });
      const people = await loadPeople(page);
      log(
        `  lista en memoria: ${people.people} personas, ${people.words} palabras, ${people.emails} correos`,
      );
      const masked = await maskPage(page, {
        money: shot.money,
        blank: shot.blank,
        extraFields: shot.extraFields,
      });
      log(`  enmascarado: ${masked.replaced} textos, ${masked.images} fotos`);
      if (masked.unmaskable)
        throw new Error(
          `hay ${masked.unmaskable} documento(s) embebido(s) que no se pueden enmascarar`,
        );
      await page.waitForTimeout(600);

      const before = await verifyPage(page);
      if (before.hits)
        throw new Error(`quedan ${before.hits} dato(s) real(es) en: ${before.where.join(', ')}`);

      // An element (scrolled into view and captured whole) or the whole viewport.
      const rawPng = shot.clip
        ? await page.locator(shot.clip).first().screenshot({ type: 'png', animations: 'disabled' })
        : await page.screenshot({ type: 'png', animations: 'disabled' });
      const outline = DRAFT ? await outlinePage(page) : null;

      const after = await verifyPage(page);
      if (after.hits)
        throw new Error('la pantalla cambió durante la captura y volvieron datos reales');
      if (guard.blocked.length > blockedBefore)
        throw new Error('la pantalla intentó escribir en Odoo (bloqueado)');

      // Even width and height, so the 1x copy is exactly half of the 2x one.
      const raw = await sharp(rawPng).metadata();
      const png = await sharp(rawPng)
        .extract({
          left: 0,
          top: 0,
          width: raw.width - (raw.width % 2),
          height: raw.height - (raw.height % 2),
        })
        .png()
        .toBuffer();
      const meta = await sharp(png).metadata();
      if (DRAFT) {
        // Draft: a masked preview + the screen's labels, to write the manual. Never in public/.
        const draft = join(OUT_DIR, 'borradores', `${shot.id}.jpg`);
        mkdirSync(dirname(draft), { recursive: true });
        await sharp(png)
          .resize({ width: Math.round(meta.width / 2) })
          .jpeg({ quality: 80 })
          .toFile(draft);
        writeFileSync(draft.replace(/\.jpg$/, '.json'), JSON.stringify(outline, null, 1));
        log(`  BORRADOR → ${draft}`);
        saved++;
        continue;
      }
      const master = join(MASTERS, `${shot.out}.png`);
      mkdirSync(dirname(master), { recursive: true });
      writeFileSync(master, png);
      const oneX = await writeWebp(
        png,
        Math.round(meta.width / 2),
        join('public', `${shot.out}.webp`),
        BUDGET_KB['1x'],
      );
      const twoX = await writeWebp(
        png,
        meta.width,
        join('public', `${shot.out}@2x.webp`),
        BUDGET_KB['2x'],
      );
      log(
        `  OK → ${shot.out}.webp ${meta.width / 2}×${meta.height / 2} (${oneX.kb} KB, q${oneX.quality}) · ` +
          `@2x ${meta.width}×${meta.height} (${twoX.kb} KB, q${twoX.quality}) · maestro ${Math.round(statSync(master).size / 1024)} KB`,
      );
      saved++;
    } catch (error) {
      log(`  DESCARTADA: ${error.message.split('\n')[0]}`);
    } finally {
      await page.close({ runBeforeUnload: false });
    }
  }
} finally {
  log(`Bloqueos del guard en la corrida: ${guard.blocked.length}`);
  await browser.close();
  if (!flag('--keep-session')) rmSync(SESSION, { force: true });
  log(`--- Fin: ${saved} de ${shots.length} capturas guardadas.`);
}
process.exit(saved === shots.length ? 0 : 1);
