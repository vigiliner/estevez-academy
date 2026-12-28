// Screenshot runner for the manuals, against PRODUCTION, read-only. Odoo by default; Vigiliner
// with `--app vigiliner`. What each app needs (login, guard, example records, masking list) lives
// in ./odoo-app.mjs and ./vigiliner/app.mjs.
//
//   ODOO_URL=… node scripts/capture/capture.mjs --only tp-empleado-01        one capture (or a list)
//   VIGILINER_URL=… node scripts/capture/capture.mjs --app vigiliner --explore   drafts of every screen
//   node scripts/capture/capture.mjs                     every capture in shots.mjs
//   node scripts/capture/capture.mjs --keep-session      keep the session for the next run
//   node scripts/capture/capture.mjs --logout            delete a kept session and exit
//
// What it does:
//  1. Opens a visible Chromium (1440×900 at 2x, Spanish, light theme) with the WRITE GUARD on.
//  2. The person logs in with their own user in that window. Nobody else sees the password.
//  3. Self-test of the guard (harmless writes must be cut). If they are not cut, it stops.
//  4. For each capture: opens the screen, masks personal data, verifies nothing real is left,
//     captures, verifies again, and only then saves:
//       - master PNG (2880 px) OUTSIDE the repo: ~/Documents/estevez-academy-capturas/maestros
//       - public/<out>.webp (1440 px) and public/<out>@2x.webp (2880 px) inside the repo.
//  5. Deletes the session file (unless --keep-session).
// Every request decision and step goes to ~/Documents/estevez-academy-capturas/capture-log.txt
// (paths and method names only — never data).
import { appendFileSync, existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { maskPage, verifyPage } from './mask.mjs';
import { odooApp } from './odoo-app.mjs';
import { vigilinerApp } from './vigiliner/app.mjs';

const args = process.argv.slice(2);
const flag = (name) => args.includes(name);
const option = (name) => {
  const at = args.indexOf(name);
  return at === -1 ? undefined : args[at + 1];
};

const APPS = { odoo: odooApp, vigiliner: vigilinerApp };
const APP = APPS[option('--app') ?? 'odoo'];
if (!APP) {
  console.error(`App desconocida. Usa --app ${Object.keys(APPS).join(' o --app ')}.`);
  process.exit(1);
}

// The address comes from the environment, so it is not published in this (public) repo:
//   ODOO_URL=https://<odoo> node scripts/capture/capture.mjs --only <id>
const withoutTrailingSlash = (url) =>
  url?.endsWith('/') ? withoutTrailingSlash(url.slice(0, -1)) : url;
const ORIGIN = withoutTrailingSlash(process.env[APP.envVar]);
if (!ORIGIN) {
  console.error(
    `Falta la variable ${APP.envVar} con la dirección de ${APP.name} (p. ej. https://mi-app.com).`,
  );
  process.exit(1);
}
const OUT_DIR = process.env.CAPTURE_DIR ?? join(homedir(), 'Documents', 'estevez-academy-capturas');
const MASTERS = join(OUT_DIR, 'maestros');
const LOG = join(OUT_DIR, 'capture-log.txt');
// One session per app (Odoo keeps the historical name).
const SESSION = join(
  tmpdir(),
  'estevez-academy-capture',
  APP === odooApp ? 'session.json' : `session-${APP.name.toLowerCase()}.json`,
);
const BUDGET_KB = { '1x': 120, '2x': 300 };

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
const POOL = flag('--explore') ? APP.explore : APP.shots;
const shots = only ? POOL.filter((shot) => only.includes(shot.id)) : POOL;
if (!shots.length) {
  console.error(`No hay capturas con id ${only}. Ids: ${POOL.map((s) => s.id).join(', ')}`);
  process.exit(1);
}

const DRAFT = flag('--draft') || flag('--explore');

/** Lets the app finish loading (network quiet and no spinner). */
async function settle(page) {
  await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
  await page
    .waitForFunction((busy) => !document.querySelector(busy), APP.busySelector, {
      timeout: 15_000,
    })
    .catch(() => {});
  await page.waitForTimeout(400);
}

/**
 * PRODUCTION RULE (2026-12-03): in production we only navigate menus, tabs and URLs, and open
 * records read-only. The only click allowed is on a TAB (each app says what a tab looks like).
 * No buttons — not even the ones that "only open a dialog" —, no toggles, no typing. Anything
 * else stops the run before touching the app. The write guard stays as the safety net, not as
 * permission.
 *
 * One step to prepare the screen:
 *   { click: '<tab selector>' } (tabs only) · { waitFor: selector } · { scroll: selector } · { wait: ms }
 */
async function runAction(page, action) {
  if (action.fill || action.press) {
    throw new Error(`Regla de producción: no se escribe ni se teclea en ${APP.name}.`);
  }
  if (action.click) {
    if (!APP.tab.rule.test(action.click)) {
      throw new Error(
        `Regla de producción: solo se permiten clics en pestañas, no en «${action.click}».`,
      );
    }
    await page.locator(`${APP.tab.scope} ${action.click}`).first().click();
  }
  if (action.waitFor)
    await page.locator(action.waitFor).first().waitFor({ state: 'visible', timeout: 30_000 });
  if (action.scroll) await page.locator(action.scroll).first().scrollIntoViewIfNeeded();
  if (action.wait) await page.waitForTimeout(action.wait);
  await settle(page);
}

/** The screen's visible labels (already masked): to write the manual with the exact names. */
async function outlinePage(page) {
  return page.evaluate((selectors) => {
    const visible = (el) => !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    const text = (el) => (el.innerText ?? '').trim().replace(/\s+/g, ' ').slice(0, 90);
    const list = (selector) =>
      [
        ...new Set(
          [...document.querySelectorAll(selector)].filter(visible).map(text).filter(Boolean),
        ),
      ].slice(0, 80);
    return {
      titles: list(selectors.titles),
      buttons: list(selectors.buttons),
      tabs: list(selectors.tabs),
      labels: list(selectors.labels),
      fields: [
        ...new Set(
          [...document.querySelectorAll(selectors.fields)]
            .filter(visible)
            .map((el) => el.getAttribute('name')),
        ),
      ].slice(0, 80),
      menus: list(selectors.menus),
      body: text(document.querySelector(selectors.body) ?? document.body).slice(0, 4000),
    };
  }, APP.outline);
}

/** Writes a WebP within budget, lowering quality step by step if needed. */
async function writeWebp(png, width, path, budgetKb) {
  for (let quality = 86; quality >= 54; quality -= 4) {
    const buffer = await sharp(png).resize({ width }).webp({ quality, effort: 6 }).toBuffer();
    if (buffer.length / 1024 <= budgetKb || quality <= 54) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, buffer);
      return { kb: Math.round(buffer.length / 1024), quality };
    }
  }
}

/** The URL of a capture, with `:id` replaced by an example record found inside the page. */
async function resolveUrl(page, shot, session) {
  if (!shot.find) return shot.url;
  // The search runs inside the page: the new tab must be on the app's origin first (a light
  // static page, no screen of the app opens).
  await page.goto(`${ORIGIN}${APP.blankPath}`);
  // `find` may be a list: the ideal example first, then plan B, C…
  for (const query of [shot.find].flat()) {
    const id = await APP.find(page, query, session);
    if (id) return shot.url.replace(':id', String(id));
  }
  throw new Error(`no hay ningún registro de ejemplo para ${APP.modelOf([shot.find].flat()[0])}`);
}

/** CSS for the picture: no caret or animations, and what must not be seen hidden or blurred. */
function pictureCss(shot) {
  return (
    '*{caret-color:transparent!important;animation:none!important;transition:none!important}' +
    (APP.hiddenAlways ? `${APP.hiddenAlways}{display:none!important}` : '') +
    // `hide`: things that must not be in the picture (the map of where someone checked in).
    (shot.hide ? `${shot.hide.join(',')}{visibility:hidden!important}` : '') +
    // `blur`: things that may be seen but never read (a map with where a client's vehicles are).
    (shot.blur ? `${shot.blur.join(',')}{filter:blur(14px)!important}` : '')
  );
}

/** Opens the screen of a capture, ready to be masked. */
async function openScreen(page, shot, session) {
  await page.setViewportSize(shot.viewport ?? { width: 1440, height: 900 });
  if (shot.storage) {
    await page.addInitScript((values) => {
      for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
    }, shot.storage);
  }
  const url = await resolveUrl(page, shot, session);
  // Vigiliner: fleet, map and role of the demonstration (see vigiliner/demo.mjs).
  await APP.beforeScreen?.(page, shot, session);
  // Company figures (headcount, turnover…) are not personal, but the site is public: the answer
  // of this READ method is replaced by fictitious figures before the page sees it.
  if (shot.fakeData) await APP.fakeData(page, shot.fakeData, log);
  await page.goto(`${ORIGIN}${url}`);
  await page.waitForSelector(shot.waitFor, { state: 'visible', timeout: 60_000 });
  await settle(page);
  for (const action of shot.actions ?? []) await runAction(page, action);
  if (shot.wait) await page.waitForTimeout(shot.wait);
  await page.addStyleTag({ content: pictureCss(shot) });
}

/** Masks the screen and checks that nothing real is left. */
async function maskScreen(page, shot, session) {
  const list = await APP.loadData(page, session);
  log(
    `  lista en memoria: ${list.people} personas, ${list.words} palabras, ${list.emails} correos` +
      (list.ids === undefined ? '' : `, ${list.ids} identificadores`),
  );
  const masked = await maskPage(page, {
    ...APP.maskOptions,
    money: shot.money,
    blank: shot.blank,
    extraFields: shot.extraFields,
    textFakes: shot.textFakes,
  });
  log(`  enmascarado: ${masked.replaced} textos, ${masked.images} fotos`);
  if (masked.unmaskable)
    throw new Error(
      `hay ${masked.unmaskable} documento(s) embebido(s) que no se pueden enmascarar`,
    );
  await page.waitForTimeout(600);
  await assertClean(page, shot, 'before');
}

async function assertClean(page, shot, moment) {
  const result = await verifyPage(page, { ...APP.maskOptions, textFakes: shot.textFakes });
  if (!result.hits) return;
  throw new Error(
    moment === 'before'
      ? `quedan ${result.hits} dato(s) real(es) en: ${result.where.join(', ')}`
      : 'la pantalla cambió durante la captura y volvieron datos reales',
  );
}

/** Even width and height, so the 1x copy is exactly half of the 2x one. */
async function evenPng(rawPng) {
  const raw = await sharp(rawPng).metadata();
  return sharp(rawPng)
    .extract({
      left: 0,
      top: 0,
      width: raw.width - (raw.width % 2),
      height: raw.height - (raw.height % 2),
    })
    .png()
    .toBuffer();
}

/** Draft: a masked preview + the screen's labels, to write the manual. Never in public/. */
async function saveDraft(shot, png, outline) {
  const meta = await sharp(png).metadata();
  const draft = join(OUT_DIR, 'borradores', `${shot.id}.jpg`);
  mkdirSync(dirname(draft), { recursive: true });
  await sharp(png)
    .resize({ width: Math.round(meta.width / 2) })
    .jpeg({ quality: 80 })
    .toFile(draft);
  writeFileSync(draft.replace(/\.jpg$/, '.json'), JSON.stringify(outline, null, 1));
  log(`  BORRADOR → ${draft}`);
}

async function saveFinal(shot, png) {
  const meta = await sharp(png).metadata();
  const master = join(MASTERS, `${shot.out}.png`);
  mkdirSync(dirname(master), { recursive: true });
  writeFileSync(master, png);
  const half = Math.round(meta.width / 2);
  const oneX = await writeWebp(png, half, join('public', `${shot.out}.webp`), BUDGET_KB['1x']);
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
}

async function captureShot(context, shot, session) {
  log(`Captura ${shot.id}: ${shot.url}`);
  const { guard } = session;
  const blockedBefore = guard.blocked.length;
  // Each capture in its own browser tab, closed WITHOUT running the app's "leave page" handlers:
  // the app never gets the chance to autosave a screen we looked at.
  const page = await context.newPage();
  try {
    await openScreen(page, shot, session);
    await maskScreen(page, shot, session);

    // An element (scrolled into view and captured whole) or the whole viewport.
    const rawPng = shot.clip
      ? await page.locator(shot.clip).first().screenshot({ type: 'png', animations: 'disabled' })
      : await page.screenshot({ type: 'png', animations: 'disabled' });
    const outline = DRAFT ? await outlinePage(page) : null;

    await assertClean(page, shot, 'after');
    if (guard.blocked.length > blockedBefore)
      throw new Error(`la pantalla intentó escribir en ${APP.name} (bloqueado)`);

    const png = await evenPng(rawPng);
    if (DRAFT) await saveDraft(shot, png, outline);
    else await saveFinal(shot, png);
    return true;
  } catch (error) {
    log(`  DESCARTADA: ${error.message.split('\n')[0]}`);
    return false;
  } finally {
    await page.close({ runBeforeUnload: false });
  }
}

/** The person logs in; then the guard locks and proves itself. */
async function logIn(context, session) {
  const page = await context.newPage();
  await page.goto(`${ORIGIN}${APP.startPath}`);
  // An expired session is noticed by the app itself, a moment after opening: wait for either screen.
  await Promise.race([
    page.waitForURL((url) => APP.isLoginPage(url.href), { timeout: 60_000 }),
    page.waitForSelector(APP.readySelector, { timeout: 60_000 }),
  ]);
  if (APP.isLoginPage(page.url())) {
    log('>>> Inicia sesión en la ventana de Chromium que se abrió (tienes 10 minutos).');
    await page.waitForURL((url) => !APP.isLoginPage(url.href), { timeout: 600_000 });
  }
  await page.waitForSelector(APP.readySelector, { timeout: 120_000 });
  session.guard.lock();
  await APP.afterLogin(page, session);
  log('Guard: prueba superada (las escrituras de prueba se cortaron antes de salir).');
  if (flag('--keep-session')) {
    mkdirSync(dirname(SESSION), { recursive: true });
    await context.storageState({ path: SESSION });
  }
}

log(`--- Corrida ${APP.name}: ${shots.map((s) => s.id).join(', ')}`);
// --headless only serves the rehearsals against a local imitation: nobody can log in there.
const browser = await chromium.launch({ headless: flag('--headless') });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 2,
  locale: 'es-MX',
  timezoneId: 'America/Mexico_City',
  colorScheme: 'light',
  storageState: existsSync(SESSION) ? SESSION : undefined,
});
const session = await APP.prepare(context, ORIGIN, log);

let saved = 0;
try {
  await logIn(context, session);
  for (const shot of shots) if (await captureShot(context, shot, session)) saved++;
} finally {
  log(`Bloqueos del guard en la corrida: ${session.guard.blocked.length}`);
  await browser.close();
  if (!flag('--keep-session')) rmSync(SESSION, { force: true });
  log(`--- Fin: ${saved} de ${shots.length} capturas guardadas.`);
}
process.exit(saved === shots.length ? 0 : 1);
