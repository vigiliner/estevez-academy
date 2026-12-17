// What must never appear in a Vigiliner screenshot, read INSIDE the browser page with the user's
// own read-only session (GET requests, through the write guard). Like the Odoo list
// (../mask.mjs), it stays only in the page's memory: Node gets counts, never a value.
//
// It fills the same store the masking barriers use (`window.__academyMask`):
//  - people: users, drivers, card holders and names typed in reports → fictitious people;
//  - ids: companies, projects, units (number, plate, VIN, engine), GPS (IMEI), SIM (ICCID, line),
//    fuel cards, licenses, suppliers and geofences → a fictitious value of the same kind, chosen
//    here so the real value never leaves the page.
import { NEVER_MASK } from '../fake-data.mjs';

/** Words that are Vigiliner interface or roles, never masked even inside a name list. */
export const VIGILINER_NEVER_MASK = [
  ...NEVER_MASK,
  'vigiliner',
  'monitor',
  'monitorista',
  'admin',
  'super',
  'conductor',
  'conductores',
  'unidad',
  'unidades',
  'demo',
  'taller',
  'interno',
  'externo',
];

/**
 * Runs in the browser, so it can only use its argument and its own helpers.
 * `rest` = `{ base, headers }`: the Supabase address and the headers of the page's own reads.
 */
export async function collectVigiliner({ rest, neverMask }) {
  const PAGE = 1000;
  const read = async (table, select) => {
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const res = await fetch(`${rest.base}/rest/v1/${table}?select=${select}`, {
        headers: { ...rest.headers, 'Range-Unit': 'items', Range: `${from}-${from + PAGE - 1}` },
      });
      if (!res.ok) throw new Error(`No se pudo leer ${table} (${res.status})`);
      const batch = await res.json();
      rows.push(...batch);
      if (batch.length < PAGE) return rows;
    }
  };
  const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const skip = new Set(neverMask);
  const pad = (n, width) => String(n).padStart(width, '0');
  const letters = (n) =>
    String.fromCodePoint(65 + (n % 26)) + String.fromCodePoint(65 + ((n + 7) % 26));

  // One fictitious value per kind and position: the same real value always gets the same twin.
  const FAKES = {
    company: (i) => `Empresa Ejemplo ${i + 1}`,
    project: (i) => `Proyecto ${letters(i)}`,
    projectCode: (i) => `PRY-${pad(i + 1, 3)}`,
    // "EJ-" and not "ECO-": a fake must never be some other unit's real number.
    unit: (i) => `EJ-${pad(i + 101, 3)}`,
    plate: (i) => `${letters(i)}X-${pad(i + 1, 3)}-A`,
    vin: (i) => `VIN${pad(i + 1, 14)}`,
    engine: (i) => `MOT${pad(i + 1, 9)}`,
    imei: (i) => `86${pad(i + 1, 13)}`,
    iccid: (i) => `8952${pad(i + 1, 15)}`,
    line: (i) => `55${pad(i + 1, 8)}`,
    card: (i) => `•••• ${pad(i + 1, 4)}`,
    license: (i) => `LIC${pad(i + 1, 6)}`,
    supplier: (i) => `Proveedor Ejemplo ${i + 1}`,
    rfc: () => 'XAXX010101000',
    geofence: (i) => `Zona ${letters(i)}`,
  };
  const ids = new Map();
  const counters = {};
  const addId = (kind, value) => {
    const real = typeof value === 'string' ? value.trim() : '';
    if (real.length < 3 || skip.has(plain(real)) || ids.has(plain(real))) return;
    counters[kind] = (counters[kind] ?? 0) + 1;
    ids.set(plain(real), [real, FAKES[kind](counters[kind] - 1)]);
  };

  const names = new Set();
  const emails = new Set();
  const addPerson = (name, email) => {
    const full = typeof name === 'string' ? name.trim() : '';
    if (full.split(/\s+/).filter((w) => w.length > 1).length >= 2) names.add(full);
    if (typeof email === 'string' && email.includes('@')) emails.add(email.trim());
  };

  // Where each sensitive value lives: column → kind of identifier, and [name, email] of people.
  const SOURCES = [
    { table: 'companies', ids: { name: 'company' } },
    { table: 'projects', ids: { name: 'project', code: 'projectCode' } },
    {
      table: 'units',
      ids: {
        name: 'unit',
        plate: 'plate',
        erp_plate: 'plate',
        serial_number: 'vin',
        engine_number: 'engine',
      },
      people: [['driver_name']],
    },
    { table: 'gps_devices', ids: { imei: 'imei' } },
    { table: 'sim_cards', ids: { iccid: 'iccid', msisdn: 'line' } },
    {
      table: 'drivers',
      ids: { phone: 'line', license_number: 'license' },
      people: [['full_name', 'email']],
    },
    {
      table: 'profiles',
      ids: { phone: 'line', pending_company_name: 'company' },
      people: [['full_name', 'email']],
    },
    {
      table: 'fuel_cards',
      ids: { card_number: 'card', plates: 'plate', eco: 'unit' },
      people: [['holder_name']],
    },
    {
      table: 'suppliers',
      ids: { name: 'supplier', phone: 'line', rfc: 'rfc' },
      people: [['contact_name', 'email']],
    },
    { table: 'geofences', ids: { name: 'geofence' } },
    { table: 'driver_reports', ids: { contact_phone: 'line' }, people: [['driver_name']] },
  ];
  const useRow = (source, row) => {
    for (const [column, kind] of Object.entries(source.ids)) addId(kind, row[column]);
    for (const [name, email] of source.people ?? []) addPerson(row[name], row[email]);
  };
  for (const source of SOURCES) {
    const columns = [...Object.keys(source.ids), ...(source.people ?? []).flat()];
    for (const row of await read(source.table, [...new Set(columns)].join(',')))
      useRow(source, row);
  }

  // Loose words of people's names (a first name alone), as in Odoo: who they come from and where.
  const owner = new Map();
  const tokens = new Set();
  for (const name of names) {
    name.split(/[\s,.]+/).forEach((word, index) => {
      if (word.length < 4 || skip.has(plain(word))) return;
      tokens.add(word);
      if (!owner.has(plain(word))) owner.set(plain(word), [name, index]);
    });
  }

  const store = {
    names: [...names].sort((a, b) => b.length - a.length),
    tokens: [...tokens].sort((a, b) => b.length - a.length),
    emails: [...emails],
    ids: [...ids.values()],
    owner,
    plain,
  };
  Object.defineProperty(globalThis, '__academyMask', { value: store, configurable: true });
  return {
    people: store.names.length,
    words: store.tokens.length,
    emails: store.emails.length,
    ids: store.ids.length,
  };
}

/** Loads the list into the page (once per page). Returns only counts. */
export async function loadVigilinerData(page, rest) {
  return page.evaluate(collectVigiliner, { rest, neverMask: VIGILINER_NEVER_MASK });
}
