// What must never appear in a Vigiliner screenshot, read INSIDE the browser page with the user's
// own read-only session (GET requests, through the write guard). Like the Odoo list
// (../mask.mjs), it stays only in the page's memory: Node gets counts, never a value.
//
// It fills the same store the masking barriers use (`window.__academyMask`):
//  - people: users, drivers, card holders and names typed in reports → fictitious people;
//  - ids: companies, projects, units (number, plate, VIN, engine), GPS (IMEI), SIM (ICCID, line),
//    fuel cards, licenses, suppliers, geofences and fuel stations → a fictitious value of the
//    same kind, chosen here so the real value never leaves the page;
//  - places: street addresses and coordinates. Google writes them on screen, so they are not in any
//    list: they are recognized by their shape.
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
  'operativo',
  'almacen',
  'direccion',
];

/**
 * Runs in the browser, so it can only use its argument and its own helpers.
 * `rest` = `{ base, headers }`: the Supabase address and the headers of the page's own reads.
 * `story` = the unit the manual talks about, if any: it takes the first number, EJ-101.
 */
export async function collectVigiliner({ rest, neverMask, story }) {
  const PAGE = 1000;
  // Always in the same order: each value takes its twin by position, so a unit keeps its number in
  // every picture, and no row can slip between two pages of the list.
  const read = async (table, select) => {
    const rows = [];
    for (let from = 0; ; from += PAGE) {
      const res = await fetch(`${rest.base}/rest/v1/${table}?select=${select}&order=id`, {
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
    station: (i) => `Estación Ejemplo ${i + 1}`,
    city: (i) => `Ciudad Ejemplo ${i + 1}`,
    address: (i) => `Calle Ejemplo ${i + 1}`,
    accessProfile: (i) => `Perfil Ejemplo ${i + 1}`,
    note: () => 'Texto de ejemplo',
  };
  const found = new Map();
  const addId = (kind, value) => {
    const real = typeof value === 'string' ? value.trim() : '';
    // A project coded "001" says nothing about a client, and masking it would change figures.
    if (kind === 'projectCode' && /^\d{1,3}$/.test(real)) return;
    // Some licenses were captured with their type ("Tipo C") as the number: that is a catalog.
    if (kind === 'license' && /^tipo [a-z]\d?$/i.test(real)) return;
    if (real.length < 3 || skip.has(plain(real)) || found.has(plain(real))) return;
    found.set(plain(real), [real, kind]);
  };

  // A fake must not carry a real value either: "EJ-333" would show a unit whose real name is
  // "333". Once everything is read, each value takes the next free twin of its kind.
  const carriesReal = (fake) => {
    const words = [...plain(fake).matchAll(/[\p{L}\p{N}]+/gu)];
    return words.some((first, i) =>
      words
        .slice(i)
        .some((last) => found.has(plain(fake).slice(first.index, last.index + last[0].length))),
    );
  };
  const chooseTwins = () => {
    const counters = {};
    const nextTwin = (kind) => {
      for (let tries = 0; ; tries++) {
        const index = counters[kind] ?? 0;
        counters[kind] = index + 1;
        const fake = FAKES[kind](index);
        // A word every twin of the kind has ("Zona") cannot be avoided by moving on.
        if (tries >= 200 || !carriesReal(fake)) return fake;
      }
    };
    return [...found.values()].map(([real, kind]) => [real, nextTwin(kind)]);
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
      ids: { name: 'supplier', phone: 'line', rfc: 'rfc', address: 'address' },
      people: [['contact_name', 'email']],
    },
    { table: 'geofences', ids: { name: 'geofence', description: 'note' } },
    // Written by each company, and often with a client's name in it.
    { table: 'access_profiles', ids: { name: 'accessProfile', description: 'note' } },
    { table: 'driver_unit_assignments', ids: {}, people: [['driver_name_fallback']] },
    { table: 'unit_gps_assignments', ids: {}, people: [['delivered_to_name']] },
    { table: 'gps_manual_deliveries', ids: {}, people: [['delivered_to_name']] },
    { table: 'work_order_tasks', ids: {}, people: [['technician']] },
    {
      table: 'fuel_loads',
      ids: { station_name: 'station', station_address: 'address', station_city: 'city' },
      people: [['driver_name']],
    },
    { table: 'driver_reports', ids: { contact_phone: 'line' }, people: [['driver_name']] },
  ];
  // The platform's own catalogs ("Pick-up", "En reparación") are interface text, even when a unit
  // or a user carries the same word.
  const CATALOGS = [
    ['unit_types', 'value,label'],
    ['unit_categories', 'value,label'],
    ['unit_conditions', 'value,label'],
    ['gps_models', 'value,brand'],
  ];
  const skipRow = (row) => {
    for (const text of Object.values(row).filter(Boolean)) {
      for (const word of [text, ...text.split(/[\s,.]+/)]) skip.add(plain(word));
    }
  };
  for (const [table, columns] of CATALOGS) {
    for (const row of await read(table, columns)) skipRow(row);
  }

  const useRow = (source, row) => {
    for (const [column, kind] of Object.entries(source.ids)) addId(kind, row[column]);
    for (const [name, email] of source.people ?? []) addPerson(row[name], row[email]);
  };
  for (const source of SOURCES) {
    const columns = ['id', ...Object.keys(source.ids), ...(source.people ?? []).flat()];
    const rows = await read(source.table, [...new Set(columns)].join(','));
    if (source.table === 'units') rows.sort((a, b) => (b.id === story) - (a.id === story));
    for (const row of rows) useRow(source, row);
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

  // Places. Google's addresses always carry a comma and the country or the ZIP code; a coordinate
  // has four decimals or more (no figure of Vigiliner does). Everything is compared in plain text.
  const STREETS = ['Av. Ejemplo', 'Blvd. Muestra', 'Calle Modelo', 'Carretera Ejemplo km'];
  const PLUS_CODE = /\b[2-9cfghjmpqrvwx]{4,8}\+[2-9cfghjmpqrvwx]{2,3}\b/;
  const ZIP_CODE = /, (?:c\.?p\.? ?)?\d{5}\b/;
  const twins = { address: new Map(), coordinate: new Map() };
  const ours = new Set();
  const twinOf = (kind, real, make) => {
    const key = plain(real).trim();
    if (ours.has(key)) return real;
    if (!twins[kind].has(key)) {
      const fake = make(twins[kind].size);
      twins[kind].set(key, fake);
      ours.add(plain(fake));
    }
    return twins[kind].get(key);
  };
  const places = {
    /** Cuts a text where an address may start or end, keeping the separators. */
    pieces: (text) => text.split(/([\n·|])/),
    isAddress: (piece) => {
      const text = plain(piece).replace(/\s+/g, ' ');
      if (PLUS_CODE.test(text)) return true;
      return text.includes(',') && (/\bmexico\b/.test(text) || ZIP_CODE.test(text));
    },
    coordinates: /(?<![\d.])[-−]?\d{1,3}\.\d{4,}(?![\d.])/g,
    // Whole emails and the short record codes (8 hexadecimal digits) go before any word: masking a
    // company's name inside its domain would leave the rest of the address on screen.
    codes: [
      [/(?<![^\s<>(),;:])[^\s@<>(),;:]+@[^\s@<>(),;:]+/g, 'colaborador1@ejemplo.com'],
      [/\b(?![a-f]{8}|\d{8})[a-f\d]{8}\b/gi, 'a1b2c3d4'],
    ],
    isOurs: (value) => ours.has(plain(value).trim()),
    fakeAddress: (real) =>
      twinOf('address', real, (i) => {
        const street = STREETS[i % STREETS.length];
        return `${street} ${100 + i * 12}, Col. Centro, 00000 Ciudad Ejemplo, México`;
      }),
    // Central Mexico, in small steps: latitudes are positive and longitudes negative.
    fakeCoordinate: (real) =>
      twinOf('coordinate', real, (i) =>
        /^\d/.test(real)
          ? (19.4326 + (i + 1) * 0.0137).toFixed(6)
          : `-${(99.1332 + (i + 1) * 0.0119).toFixed(6)}`,
      ),
  };

  const store = {
    names: [...names].sort((a, b) => b.length - a.length),
    tokens: [...tokens].sort((a, b) => b.length - a.length),
    emails: [...emails],
    ids: chooseTwins(),
    places,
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
export async function loadVigilinerData(page, rest, story) {
  return page.evaluate(collectVigiliner, { rest, neverMask: VIGILINER_NEVER_MASK, story });
}
