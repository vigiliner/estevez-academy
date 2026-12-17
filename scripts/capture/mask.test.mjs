// Tests of the masking barriers, run the way Playwright runs them: each in-page function is turned
// into text and evaluated inside a simulated page, so they can only use their argument and their
// own helpers. All data here is invented. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { JSDOM } from 'jsdom';
import {
  collectPeople,
  findRealData,
  maskArguments,
  maskInPage,
  verifyArguments,
} from './mask.mjs';
import { collectVigiliner, VIGILINER_NEVER_MASK } from './vigiliner/collect.mjs';
import { NEVER_MASK } from './fake-data.mjs';

/** A simulated page whose `fetch` answers from `answer(url, body)`. */
function pageWith(html, answer) {
  const dom = new JSDOM(`<!doctype html><body>${html}</body>`, { runScripts: 'outside-only' });
  dom.window.fetch = async (url, init) => {
    const json = answer(String(url), init?.body ? JSON.parse(init.body) : null);
    return { ok: true, status: 200, json: async () => json };
  };
  const run = (fn, arg) => dom.window.eval(`(${fn.toString()})(${JSON.stringify(arg)})`);
  return { dom, document: dom.window.document, run };
}

// --- Odoo --------------------------------------------------------------------------------------

const ODOO_ROWS = {
  'hr.employee': [{ name: 'Rosalba Quintanilla Ortega', work_email: 'rquintanilla@acme.test' }],
  'res.users': [{ name: 'Teodoro Valdivia Ruelas', login: 'tvaldivia@acme.test' }],
  'hr.candidate': [],
  'hr.applicant': [],
  'res.company': [{ name: 'Acme Industrial' }],
};
const odooAnswer = (url, body) => ({ result: ODOO_ROWS[body.params.model] });

const ODOO_HTML = `
  <table><thead><tr><th>Empleado</th></tr></thead>
  <tbody><tr><td class="o_data_cell">Rosalba Quintanilla Ortega</td></tr>
  <tr><td class="o_data_cell">Aprobó: Teodoro</td></tr>
  <tr><td class="o_data_cell">rquintanilla@acme.test · 618 123 4567</td></tr></tbody></table>
  <span class="o_form_label">Acme Industrial</span>`;

test('Odoo: names, emails and phones are masked; labels are not', async () => {
  const { document, run } = pageWith(ODOO_HTML, odooAnswer);
  await run(collectPeople, { neverMask: NEVER_MASK });
  assert.ok((await run(findRealData, verifyArguments())).hits > 0, 'before masking it finds data');

  const count = await run(maskInPage, maskArguments());
  const text = document.body.textContent;
  assert.ok(count.replaced >= 4);
  for (const real of [
    'Rosalba',
    'Quintanilla',
    'Teodoro',
    'rquintanilla@acme.test',
    '618 123 4567',
  ]) {
    assert.ok(!text.includes(real), real);
  }
  assert.match(text, /Empleado/);
  assert.equal((await run(findRealData, verifyArguments())).hits, 0);
});

// --- Vigiliner ---------------------------------------------------------------------------------

const VIGILINER_ROWS = {
  companies: [{ name: 'Transportes Zacatecas Norte' }],
  projects: [{ name: 'Obra Presa Sur', code: 'OPS' }],
  units: [
    {
      name: 'TRC-417',
      plate: 'JKL-88-21',
      erp_plate: null,
      serial_number: '3HSDJAPR5FN612345',
      engine_number: null,
      driver_name: 'Anselmo Garduño Pinedo',
    },
  ],
  gps_devices: [{ imei: '864512047788231' }],
  sim_cards: [{ iccid: '8952140061234567890', msisdn: '6181239876' }],
  drivers: [
    { full_name: 'Anselmo Garduño Pinedo', email: null, phone: null, license_number: 'DGO99812' },
  ],
  profiles: [
    {
      full_name: 'Maricela Ontiveros Lugo',
      email: 'montiveros@tzn.test',
      phone: null,
      pending_company_name: null,
    },
  ],
  fuel_cards: [{ card_number: '5062771234569012', holder_name: null, plates: null, eco: null }],
  suppliers: [
    { name: 'Refaccionaria El Tornillo', contact_name: null, phone: null, email: null, rfc: null },
  ],
  geofences: [{ name: 'Patio Planta Lerdo' }],
  driver_reports: [],
};
const tableOf = (url) => new URL(url).pathname.split('/').at(-1);
const vigilinerAnswer = (url) => VIGILINER_ROWS[tableOf(url)];
const REST = { base: 'https://abc.supabase.co', headers: { apikey: 'x' } };
const VG_OPTIONS = {
  interfaceText: 'thead th, label, aside nav',
  extraImages: [String.raw`/storage/v1/object/`],
};

const VIGILINER_HTML = `
  <aside><nav><a>Unidades</a></nav></aside>
  <h1>TRC-417</h1>
  <table><thead><tr><th>Placa</th><th>IMEI</th></tr></thead>
  <tbody><tr><td>JKL-88-21</td><td>864512047788231</td></tr></tbody></table>
  <p>Empresa: Transportes Zacatecas Norte · Proyecto: Obra Presa Sur</p>
  <p>Conductor: Anselmo Garduño Pinedo (Anselmo), licencia DGO99812</p>
  <p>SIM 8952140061234567890, línea 6181239876, tarjeta 5062771234569012</p>
  <p>VIN 3HSDJAPR5FN612345 · Proveedor: Refaccionaria El Tornillo · Patio Planta Lerdo</p>
  <p>Invitó a montiveros@tzn.test (Maricela Ontiveros Lugo)</p>
  <img src="https://abc.supabase.co/storage/v1/object/sign/drivers/a.jpg?token=1">`;

test('Vigiliner: companies, units, devices, people and photos are masked', async () => {
  const { document, run } = pageWith(VIGILINER_HTML, vigilinerAnswer);
  const counts = await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  assert.equal(counts.people, 2);
  assert.ok(counts.ids >= 12, `ids: ${counts.ids}`);
  assert.ok((await run(findRealData, verifyArguments(VG_OPTIONS))).hits > 0);

  const count = await run(maskInPage, maskArguments(VG_OPTIONS));
  const text = document.body.textContent;
  for (const real of [
    'TRC-417',
    'JKL-88-21',
    '864512047788231',
    'Transportes Zacatecas',
    'Obra Presa',
    'Anselmo',
    'DGO99812',
    '8952140061234567890',
    '6181239876',
    '5062771234569012',
    '3HSDJAPR5FN612345',
    'Tornillo',
    'Planta Lerdo',
    'montiveros',
    'Ontiveros',
  ]) {
    assert.ok(!text.includes(real), real);
  }
  assert.match(text, /Empresa Ejemplo 1/);
  assert.match(text, /EJ-101/);
  assert.match(text, /Placa/);
  assert.match(text, /Unidades/);
  assert.equal(count.images, 1);
  assert.match(document.querySelector('img').src, /^data:image\/svg/);
  assert.equal((await run(findRealData, verifyArguments(VG_OPTIONS))).hits, 0);
});

test('Vigiliner: a value left on screen is caught by the verification', async () => {
  const { document, run } = pageWith('<p>Sin datos</p>', vigilinerAnswer);
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  // Something the screen draws AFTER the masking (a late refresh) brings a real IMEI back.
  document.body.insertAdjacentHTML('beforeend', '<span>864512047788231</span>');
  const result = await run(findRealData, verifyArguments(VG_OPTIONS));
  assert.equal(result.hits, 1);
  assert.match(result.where[0], /identificador/);
  assert.doesNotMatch(result.where[0], /8645/);
});

test('Vigiliner: interface words are never masked, even inside the list', async () => {
  const rows = {
    ...VIGILINER_ROWS,
    geofences: [{ name: 'Taller' }],
    companies: [{ name: 'Demo' }],
  };
  const { document, run } = pageWith('<p>Taller · Demo</p>', (url) => rows[tableOf(url)]);
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  assert.equal(document.body.textContent, 'Taller · Demo');
});
