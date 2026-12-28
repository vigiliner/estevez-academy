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
  unit_types: [{ value: 'pick-up', label: 'Pick-up' }],
  unit_categories: [{ value: 'flota-mayor', label: 'Flota mayor' }],
  unit_conditions: [{ value: 'repair', label: 'En reparación' }],
  gps_models: [{ value: 'GV55W', brand: 'Queclink' }],
  fuel_loads: [
    {
      station_name: 'Gasolinera El Mezquite',
      station_address: 'Carr. Vieja 12',
      station_city: null,
    },
  ],
};
const tableOf = (url) => new URL(url).pathname.split('/').at(-1);
const vigilinerAnswer = (url) => VIGILINER_ROWS[tableOf(url)] ?? [];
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

test('Vigiliner: a fictitious number never carries the real one of another unit', async () => {
  const unit = (name, plate) => ({ ...VIGILINER_ROWS.units[0], name, plate });
  // "101" is a real unit here, and "001" part of a real plate of another one: the twins skip both.
  const units = [unit('101', '001-A'), unit('TRC-9', 'ZZZ-1')];
  const { document, run } = pageWith('<b>101</b><i>TRC-9</i><u>001-A</u>', (url) =>
    tableOf(url) === 'units' ? units : vigilinerAnswer(url),
  );
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  assert.equal(document.querySelector('b').textContent, 'EJ-102');
  assert.equal(document.querySelector('i').textContent, 'EJ-103');
  assert.doesNotMatch(document.querySelector('u').textContent, /001-A/);
  assert.equal((await run(findRealData, verifyArguments(VG_OPTIONS))).hits, 0);
});

test('Vigiliner: the list is always read in the same order, so a unit keeps its number', async () => {
  const unordered = [];
  const { run } = pageWith('<p>Sin datos</p>', (url) => {
    if (new URL(url).searchParams.get('order') !== 'id') unordered.push(tableOf(url));
    return vigilinerAnswer(url);
  });
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  assert.deepEqual(unordered, []);
});

test('Vigiliner: the unit of the manual is always EJ-101', async () => {
  const unit = (id, name) => ({ ...VIGILINER_ROWS.units[0], id, name, plate: `ZZZ-${id}` });
  const units = [unit('a', 'TRC-8'), unit('b', 'TRC-9'), unit('c', 'TRC-7')];
  const { document, run } = pageWith('<b>TRC-9</b><i>TRC-8</i><u>TRC-7</u>', (url) =>
    tableOf(url) === 'units' ? units : vigilinerAnswer(url),
  );
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK, story: 'b' });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  const shown = ['b', 'i', 'u'].map((tag) => document.querySelector(tag).textContent);
  assert.deepEqual(shown, ['EJ-101', 'EJ-102', 'EJ-103']);
});

test('Vigiliner: what each company writes is masked too: access profiles and people in records', async () => {
  const rows = {
    access_profiles: [
      { name: 'Clientes Fibra Azul', description: 'Solo cuadrillas de Fibra Azul' },
      { name: 'Monitorista', description: null },
    ],
    work_order_tasks: [{ technician: 'Evaristo Colunga Prado' }],
  };
  const { document, run } = pageWith(
    '<b>Clientes Fibra Azul</b><i>Solo cuadrillas de Fibra Azul</i><u>Evaristo Colunga Prado</u><s>Monitorista</s>',
    (url) => rows[tableOf(url)] ?? vigilinerAnswer(url),
  );
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  assert.equal(document.querySelector('b').textContent, 'Perfil Ejemplo 1');
  assert.equal(document.querySelector('i').textContent, 'Texto de ejemplo');
  assert.doesNotMatch(document.querySelector('u').textContent, /Evaristo|Colunga|Prado/);
  assert.equal(document.querySelector('s').textContent, 'Monitorista');
  assert.equal((await run(findRealData, verifyArguments(VG_OPTIONS))).hits, 0);
});

test('Vigiliner: an invented full name stays whole, but a real person with that name is masked', async () => {
  const people =
    (...names) =>
    async (drivers) => {
      const rows = { drivers: names.map((full_name) => ({ full_name, email: null })) };
      const { document, run } = pageWith(drivers, (url) => rows[tableOf(url)] ?? []);
      await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
      await run(maskInPage, maskArguments(VG_OPTIONS));
      return document.body.textContent;
    };
  const html = '<b>Ana López Martínez</b>';
  assert.equal(await people('Pedro López Zamudio')(html), 'Ana López Martínez');
  assert.notEqual(
    await people('Otra Persona Primero', 'ANA LOPEZ  MARTINEZ')(html),
    'Ana López Martínez',
  );
  assert.doesNotMatch(await people('Pedro López Zamudio')('<b>Pedro López Zamudio</b>'), /Zamudio/);
});

test('Vigiliner: interface words are never masked, even inside the list', async () => {
  const rows = {
    ...VIGILINER_ROWS,
    geofences: [{ name: 'Taller' }],
    companies: [{ name: 'Demo' }],
    // Junk records called like a word of the catalogs, or like a figure.
    units: [{ name: 'Pick-Up' }],
    projects: [{ name: 'Obra Presa Sur', code: '262' }],
    profiles: [{ full_name: 'Prudencio Mayor' }],
  };
  const { document, run } = pageWith(
    '<p>Taller · Demo · Flota mayor · Pick-up · 262</p>',
    (url) => rows[tableOf(url)] ?? [],
  );
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  assert.equal(document.body.textContent, 'Taller · Demo · Flota mayor · Pick-up · 262');
});

const PLACES_HTML = `
  <span title="Blvd. Las Jacarandas 456, Lomas, 34100 Victoria, Dgo., México">Blvd. Las Jacarandas 456, Lomas, 34100 Victoria, Dgo., México</span>
  <p>2XJ7+4Q Gómez Palacio, Durango</p>
  <p>Parada 1 · 24.027745, -104.653187 · 19 min</p>
  <p>Dirección no disponible (24.02774, -104.65318)</p>
  <p>Cargó en Gasolinera El Mezquite, Carr. Vieja 12</p>
  <p id="figures">Recorrido 1,234.56 km, 82.5 km/h, 12.345 L</p>`;

test('Vigiliner: addresses and coordinates are masked; figures are not', async () => {
  // A real geofence called like a word of our fictitious addresses must not be a false alarm.
  const rows = { ...VIGILINER_ROWS, geofences: [{ name: 'Centro' }] };
  const { document, run } = pageWith(PLACES_HTML, (url) => rows[tableOf(url)] ?? []);
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  assert.ok((await run(findRealData, verifyArguments(VG_OPTIONS))).hits >= 5);

  await run(maskInPage, maskArguments(VG_OPTIONS));
  const html = document.body.innerHTML;
  for (const real of ['Jacarandas', '34100', '2XJ7', '24.02', '104.65', 'Mezquite', 'Vieja 12']) {
    assert.ok(!html.includes(real), real);
  }
  assert.match(html, /Parada 1 · 19\.\d{6}, -99\.\d{6} · 19 min/);
  assert.equal(
    document.querySelector('#figures').textContent,
    'Recorrido 1,234.56 km, 82.5 km/h, 12.345 L',
  );
  assert.equal((await run(findRealData, verifyArguments(VG_OPTIONS))).hits, 0);

  // Masking twice changes nothing: what is already fictitious stays.
  await run(maskInPage, maskArguments(VG_OPTIONS));
  assert.equal(document.body.innerHTML, html);
});

test('Vigiliner: an address drawn after the masking is caught, without printing it', async () => {
  const { document, run } = pageWith('<p>Buscando dirección…</p>', vigilinerAnswer);
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  document.body.insertAdjacentHTML(
    'beforeend',
    '<span>Calle Pino 8, 35000 Lerdo, Dgo., Mexico</span>',
  );
  const result = await run(findRealData, verifyArguments(VG_OPTIONS));
  assert.equal(result.hits, 1);
  assert.match(result.where[0], /dirección o coordenada/);
  assert.doesNotMatch(result.where[0], /Pino|Lerdo/);
});

test('an embedded document stops the capture; the empty frame of a map does not', async () => {
  const { document, run } = pageWith('<iframe id="map"></iframe>', vigilinerAnswer);
  // jsdom has no layout: every element gets a size.
  document.defaultView.HTMLElement.prototype.getBoundingClientRect = () => ({
    width: 100,
    height: 100,
  });
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  const unmaskable = async () => (await run(maskInPage, maskArguments(VG_OPTIONS))).unmaskable;
  assert.equal(await unmaskable(), 0);
  document.querySelector('#map').contentDocument.body.innerHTML = '<p>Factura</p>';
  assert.equal(await unmaskable(), 1);
  document.querySelector('#map').remove();
  document.body.insertAdjacentHTML('beforeend', '<iframe src="about:blank#factura.pdf"></iframe>');
  assert.equal(await unmaskable(), 1);
});

test('Vigiliner: emails go whole, and so do initials and record codes', async () => {
  // The domain is the company's name and the start is not in any list: nothing may survive.
  const rows = {
    ...VIGILINER_ROWS,
    companies: [{ name: 'Zacatrans' }],
    profiles: [{ full_name: 'Zenaida Ontiveros Lugo', email: null }],
  };
  const html = `<div><span class="rounded-full"><i class="circle">Z</i></span><b>Zenaida Ontiveros Lugo</b></div>
    <div class="gm-style"><b class="rounded-full">B</b></div>
    <p>jefa.patio7@zacatrans.mx</p><p>3b4fe609</p><p>Serie 12345678</p>`;
  const { document, run } = pageWith(html, (url) => rows[tableOf(url)] ?? []);
  await run(collectVigiliner, { rest: REST, neverMask: VIGILINER_NEVER_MASK });
  await run(maskInPage, maskArguments(VG_OPTIONS));
  const text = document.body.textContent;
  for (const real of ['jefa', 'patio7', 'zacatrans', '3b4fe609', 'Zenaida']) {
    assert.ok(!text.includes(real), real);
  }
  assert.match(text, /colaborador1@ejemplo\.com/);
  assert.equal(document.querySelector('.rounded-full .circle').textContent, 'A');
  assert.equal(document.querySelector('.gm-style').textContent, 'B');
  assert.equal((await run(findRealData, verifyArguments(VG_OPTIONS))).hits, 0);

  document.body.insertAdjacentHTML('beforeend', '<i>jefa.patio7@Empresa</i>');
  const late = await run(findRealData, verifyArguments(VG_OPTIONS));
  assert.equal(late.hits, 1);
  assert.match(late.where[0], /correo o código/);
});
