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
import { SHOTS } from './shots.mjs';

// The Odoo address comes from the environment, so it is not published in this (public) repo:
//   ODOO_URL=https://<odoo> node scripts/capture/capture.mjs --only <id>
const ODOO = process.env.ODOO_URL?.replace(/\/+$/, '');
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
const shots = only ? SHOTS.filter((shot) => only.includes(shot.id)) : SHOTS;
if (!shots.length) {
  console.error(`No hay capturas con id ${only}. Ids: ${SHOTS.map((s) => s.id).join(', ')}`);
  process.exit(1);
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
    try {
      await page.goto(`${ODOO}${shot.url}`);
      await page.waitForSelector(shot.waitFor, { state: 'visible', timeout: 60_000 });
      await page.waitForLoadState('networkidle', { timeout: 15_000 }).catch(() => {});
      await page.addStyleTag({
        content:
          '*{caret-color:transparent!important;animation:none!important;transition:none!important}',
      });
      const people = await loadPeople(page);
      log(
        `  lista en memoria: ${people.people} personas, ${people.words} palabras, ${people.emails} correos`,
      );
      const masked = await maskPage(page, { money: shot.money });
      log(`  enmascarado: ${masked.replaced} textos, ${masked.images} fotos`);
      if (masked.unmaskable)
        throw new Error(
          `hay ${masked.unmaskable} documento(s) embebido(s) que no se pueden enmascarar`,
        );
      await page.waitForTimeout(600);

      const before = await verifyPage(page);
      if (before.hits)
        throw new Error(`quedan ${before.hits} dato(s) real(es) en: ${before.where.join(', ')}`);

      const clip = shot.clip ? await page.locator(shot.clip).first().boundingBox() : null;
      const png = await page.screenshot({ type: 'png', clip: clip ?? undefined });

      const after = await verifyPage(page);
      if (after.hits)
        throw new Error('la pantalla cambió durante la captura y volvieron datos reales');
      if (guard.blocked.length > blockedBefore)
        throw new Error('la pantalla intentó escribir en Odoo (bloqueado)');

      const meta = await sharp(png).metadata();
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
      log(`  DESCARTADA: ${error.message}`);
    }
  }
} finally {
  log(`Bloqueos del guard en la corrida: ${guard.blocked.length}`);
  await browser.close();
  if (!flag('--keep-session')) rmSync(SESSION, { force: true });
  log(`--- Fin: ${saved} de ${shots.length} capturas guardadas.`);
}
process.exit(saved === shots.length ? 0 : 1);
