// The demonstration layer: what the screens receive in the capture browser is a small fictitious
// fleet, so maps can be seen sharp and no real figure, position or zone is published. It changes
// ANSWERS only, inside this browser: every request is still decided by the write guard, and what
// the guard blocks is never asked here.
//
//  - fleet: a coherent part of the units (the same ones in every table) and totals reduced alike.
//  - places: positions and geofences moved to public spots of central Mexico; client layers out.
//  - status: which units are moving and how fast is made up.
//  - users and growth: totals of people reduced, and made-up registration dates.
//  - examples: incidents and external drivers, which production does not have yet.
//  - workshop: every table of Taller Mecánico, answered here (./demo-taller.mjs).
//  - paperwork: every table of Trámites Vehiculares, answered here (./demo-tramites.mjs).
//  - fuel: every table and report of Combustible, answered here (./demo-combustible.mjs).
//  - platform: the GPS inventory of Administración, only where a capture asks for it
//    (`shot.platform`, ./demo-administracion.mjs).
//  - role: the screens as a company admin, monitor or viewer sees them (`shot.role`).
//
// The masking list (./collect.mjs) must read everything as it is: it is recognized by its Range
// header, which the app never sends.
import { FAKE_PEOPLE } from '../fake-data.mjs';
import { buildPlatform, isPlatformQuestion, platformAnswer } from './demo-administracion.mjs';
import { buildFuel, fuelAnswer, isFuelQuestion } from './demo-combustible.mjs';
import { buildWorkshop, isWorkshopQuestion, workshopAnswer } from './demo-taller.mjs';
import { buildPaperwork, isPaperworkQuestion, paperworkAnswer } from './demo-tramites.mjs';
import { decideVigiliner } from './guard.mjs';

/** Public spots (avenues and highways), never a client's address. */
const SPOTS = [
  [19.4326, -99.1332],
  [19.3467, -99.1617],
  [19.4847, -99.2053],
  [19.2923, -99.6557],
  [19.0433, -98.1983],
  [19.3139, -98.2404],
  [20.5888, -100.3899],
  [20.3889, -99.9958],
  [20.1011, -98.7591],
  [18.9242, -99.2216],
  [19.7008, -101.1844],
  [20.5235, -100.8157],
  [19.8301, -99.1009],
  [19.5438, -98.9105],
];

const KEEP_ALL_BELOW = 20;
const MINUTE = 60_000;

/** A number from 0 to 1 that depends only on the text. */
export function share(text) {
  let hash = 2166136261;
  for (const ch of String(text)) hash = Math.imul(hash ^ ch.codePointAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822519);
  return ((hash ^ (hash >>> 13)) >>> 0) / 4294967296;
}

/** The fictitious place of a record: always the same for the same id. */
export function placeOf(id) {
  const [lat, lng] = SPOTS[Math.floor(share(`${id}·spot`) * SPOTS.length)];
  return [
    Number((lat + (share(`${id}·lat`) - 0.5) * 0.09).toFixed(6)),
    Number((lng + (share(`${id}·lng`) - 0.5) * 0.09).toFixed(6)),
  ];
}

/** A six-sided zone around the record's place, as Vigiliner keeps it: [longitude, latitude]. */
export function zoneOf(id) {
  const [lat, lng] = placeOf(id);
  const size = 0.012 + share(`${id}·size`) * 0.014;
  return Array.from({ length: 6 }, (_, i) => {
    const angle = (i * Math.PI) / 3;
    return [lng + size * Math.cos(angle), lat + size * 0.8 * Math.sin(angle)];
  });
}

const LAT_KEY = /^(last_|station_)?latitude$/;
const LNG_KEY = /^(last_|station_)?longitude$/;

/** Every position inside a row, at any depth, moved to the fictitious place of its record. */
export function movePlaces(value, owner = '') {
  if (Array.isArray(value)) return value.map((item, i) => movePlaces(item, `${owner}·${i}`));
  if (!value || typeof value !== 'object') return value;
  const id = value.unit_id ?? value.id ?? owner;
  const [lat, lng] = placeOf(id);
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => {
      if (item === null) return [key, item];
      if (LAT_KEY.test(key)) return [key, lat];
      if (LNG_KEY.test(key)) return [key, lng];
      if (key === 'polygon') return [key, zoneOf(id)];
      return [key, movePlaces(item, id)];
    }),
  );
}

/**
 * Made-up movement: about half of the units with GPS are on the road right now. For Vigiliner
 * `offline` means "no GPS assigned" and `idle` "stopped", so a unit without GPS stays as it is.
 */
function withStatus(unit, now) {
  if (!('status' in unit) || unit.status === 'offline' || !unit.gps_has_reported) return unit;
  const luck = share(`${unit.id}·status`);
  const active = luck < 0.55;
  // Vigiliner calls "active" a unit that goes faster than 3 km/h: it always has a speed.
  const speed = Math.round(28 + share(`${unit.id}·speed`) * 58);
  const seen = new Date(now - (active ? luck * 2 : 30 + luck * 300) * MINUTE).toISOString();
  const made = {
    status: active ? 'active' : 'idle',
    speed_kmh: active ? speed : 0,
    engine_off: !active,
    heading: Math.round(share(`${unit.id}·heading`) * 359),
    last_seen_at: seen,
    last_moving_time: seen,
  };
  // Only what the screen asked for.
  return { ...unit, ...Object.fromEntries(Object.entries(made).filter(([key]) => key in unit)) };
}

/** The dashboard names its units by plate only: one that has none would be a row with no name. */
function withPlate(unit) {
  if (!('plate' in unit) || unit.plate || 'name' in unit) return unit;
  const number = 100 + Math.floor(share(`${unit.id}·plate`) * 900);
  return { ...unit, plate: `ZZX-${number}-A` };
}

/** The assignments of the units that production marks as "Asignado" without keeping who has them. */
export function withMissingDrivers(rows, assigned) {
  const known = new Set(rows.map((row) => row.unit_id));
  const missing = assigned.filter(({ id }) => !known.has(id));
  return [
    ...rows,
    ...missing.map(({ id }) => ({
      unit_id: id,
      role: 'titular',
      driver_name_fallback: null,
      drivers: null,
    })),
  ];
}

/** The list of units asks who has each one: every unit at once, by unit. */
function asksWhoHasEach(table, query) {
  const columns = query.get('select') ?? '';
  return (
    table === 'driver_unit_assignments' &&
    columns.startsWith('unit_id') &&
    columns.includes('drivers(') &&
    !query.has('unit_id') &&
    !query.has('driver_id')
  );
}

/**
 * A unit shared between companies comes without the name of its driver when the screen asks for
 * one company only: the list would show an "Asignado" unit with nobody in it.
 */
function withDriverName(row) {
  if (!('drivers' in row) || row.drivers || row.driver_name_fallback) return row;
  const name = FAKE_PEOPLE[Math.floor(share(`${row.unit_id}·driver`) * FAKE_PEOPLE.length)];
  return { ...row, driver_name_fallback: name };
}

/** Example external drivers, with the shape of the real ones. */
export function exampleDrivers(companyId) {
  return FAKE_PEOPLE.slice(40, 46).map((name, i) => ({
    id: `00000000-0000-4000-8000-0000000001${i}0`,
    company_id: companyId,
    full_name: name,
    kind: 'externo',
    active: i !== 4,
    phone: '+52 55 0000 0000',
    email: null,
    license_number: `LIC00090${i}`,
    license_type: ['B', 'E', 'B', 'C', 'B', 'E'][i],
    license_state: ['Puebla', 'Federal', 'Querétaro', 'Hidalgo', 'México', 'Federal'][i],
    license_expires_at: `202${8 + (i % 2)}-0${i + 2}-15`,
    license_permanent: false,
    notes: null,
    odoo_employee_id: null,
    photo_path: null,
    project_id: null,
    projects: null,
    unit_id: null,
    created_at: '2026-07-01T12:00:00Z',
    updated_at: '2026-07-01T12:00:00Z',
    deleted_at: null,
  }));
}

/** The recent trail of a unit: a gentle curve that ends where the unit is. */
export function trailTo([lat, lng], rows) {
  return rows.map((row, i) => ({
    ...row,
    latitude: Number((lat - i * 0.0009).toFixed(6)),
    longitude: Number((lng - i * 0.0013 - 0.004 * Math.sin(i / 9)).toFixed(6)),
  }));
}

const INCIDENTS = [
  ['Falla de frenos en ruta', 'falla_mecanica', 'high', 'open', 2],
  ['Golpe leve en estacionamiento', 'siniestro', 'medium', 'in_progress', 9],
  ['Exceso de velocidad en autopista', 'exceso_velocidad', 'medium', 'closed', 26],
  ['Llanta ponchada', 'falla_mecanica', 'low', 'closed', 51],
  ['Robo de herramienta', 'robo', 'critical', 'in_progress', 74],
  ['Espejo lateral roto', 'otro', 'low', 'closed', 98],
];

/** Example incidents, with the shape of the real ones. */
export function exampleIncidents(companyId, now) {
  return INCIDENTS.map(([title, type, severity, status, hours], i) => {
    const at = new Date(now - hours * 60 * MINUTE).toISOString();
    const [latitude, longitude] = placeOf(`incidencia-${i}`);
    return {
      id: `00000000-0000-4000-8000-00000000000${i}`,
      company_id: companyId,
      title,
      type,
      severity,
      status,
      description: null,
      unit_id: null,
      driver_id: null,
      evidence_paths: [],
      latitude,
      longitude,
      occurred_at: at,
      created_at: at,
      updated_at: at,
      created_by: null,
      closed_at: status === 'closed' ? at : null,
      closed_by: null,
      deleted_at: null,
    };
  });
}

/** Registration dates of the last five months, a few more each month: the growth chart. */
export function growthDates(count, now) {
  return Array.from({ length: count }, (_, i) => {
    const daysAgo = 150 * (1 - ((i + 0.5) / count) ** 0.6);
    return { created_at: new Date(now - daysAgo * 24 * 60 * MINUTE).toISOString() };
  });
}

/** Total of a PostgREST answer ("0-9/482"), reduced like the fleet. */
export function smallerTotal(contentRange, part) {
  const [range, total] = contentRange.split('/');
  if (!/^\d+$/.test(total ?? '') || Number(total) <= KEEP_ALL_BELOW) return contentRange;
  return `${range}/${Math.max(KEEP_ALL_BELOW, Math.round(Number(total) * part))}`;
}

/** Tables that follow the fleet. Catalogs and companies stay whole. */
const CUT = new Set([
  'units',
  'unit_gps_assignments',
  'unit_odometer_worklist',
  'driver_unit_assignments',
  'gps_devices',
  'sim_cards',
  'drivers',
]);
/** Lists of people: reduced by person, the same ones in every table. */
const CUT_USERS = new Set(['profiles', 'user_roles', 'company_members']);

const reduced = (count, part) => Math.max(1, Math.round(count * part));

/** The rows that stay in the picture. Short lists and lookups of given people stay whole. */
function chooseRows({ table, query, rows, part, usersPart, keep }) {
  // The units of a page of drivers: a short list, but of units that may have left the picture.
  const ofDrivers =
    table === 'driver_unit_assignments' && query.get('driver_id')?.startsWith('in.');
  if (rows.length <= KEEP_ALL_BELOW && !ofDrivers) return rows;
  if (CUT_USERS.has(table)) {
    if (query.has('user_id')) return rows;
    return rows.filter((row, i) => share(row.user_id ?? `${table}·${i}`) < usersPart);
  }
  if (!CUT.has(table)) return rows;
  // The catalogs count units by one column, without their id: there each row goes by its place.
  const unitOf = (row, i) => row?.unit_id ?? row?.id ?? `${table}·${i}`;
  return rows.filter((row, i) => keep.has(unitOf(row, i)) || share(unitOf(row, i)) < part);
}

/** A report made by a database function: one row per unit, so it is reduced like the fleet. */
export function demoReport({ rows, part, keep }) {
  const perUnit = Array.isArray(rows) && rows.length > KEEP_ALL_BELOW && 'unit_id' in rows[0];
  const chosen = perUnit
    ? rows.filter((row) => keep.has(row.unit_id) || share(row.unit_id) < part)
    : rows;
  return movePlaces(chosen);
}

/** The totals of each company, reduced like the lists they count. */
const withTotals = (part, usersPart) => (row) => ({
  ...row,
  units_count: reduced(row.units_count, part),
  users_count: reduced(row.users_count, usersPart),
  admins_count: reduced(row.admins_count, usersPart),
});

/**
 * The answer the screen gets. `part` is how much of the fleet stays, `usersPart` how many people,
 * `keep` the units that must stay (the ones a capture opens) and `trailOf` the unit a GPS belongs
 * to.
 */
export function demoAnswer(ask) {
  const { table, query, rows, part, usersPart, companyId, trailOf, now } = ask;
  if (table === 'kmz_layers') return [];
  if (table === 'incidents') return query.has('unit_id') ? [] : exampleIncidents(companyId, now);
  if (table === 'drivers' && query.get('kind') === 'eq.externo' && !rows.length) {
    return exampleDrivers(companyId);
  }
  if (!Array.isArray(rows)) {
    const [row] = demoAnswer({ ...ask, rows: [rows] });
    return row;
  }
  if (query.get('select') === 'created_at' && rows.length > KEEP_ALL_BELOW) {
    return growthDates(reduced(rows.length, CUT_USERS.has(table) ? usersPart : part), now);
  }
  if (table === 'company_stats') return rows.map(withTotals(part, usersPart));
  if (table === 'gps_positions') return trailTo(placeOf(trailOf), rows);
  const moved = movePlaces(chooseRows(ask));
  if (table === 'driver_unit_assignments') return moved.map(withDriverName);
  return table === 'units' ? moved.map((unit) => withPlate(withStatus(unit, now))) : moved;
}

/**
 * The dashboards count the active units without asking whether their GPS has ever reported. The
 * question is completed so they count the same units as the list. Null when nothing is missing.
 */
export function completeQuestion(table, url) {
  const columns = url.searchParams.get('select')?.split(',') ?? [];
  if (table !== 'units' || !columns.includes('status') || columns.includes('gps_has_reported'))
    return null;
  const complete = new URL(url);
  complete.searchParams.set('select', [...columns, 'gps_has_reported'].join(','));
  return complete.href;
}

const withoutReported = ({ gps_has_reported: _added, ...unit }) => unit;

/** Who the session is, as the app asks it when it opens: the answer for another role. */
export function roleAnswer({ table, query, rows, role, companyId, me }) {
  if (!role) return rows;
  if (!query.get('user_id')?.startsWith('eq.')) {
    // A company does not see the people of the platform in its list of users.
    if (table !== 'user_roles' || !Array.isArray(rows)) return rows;
    const inCompany = (row) => (row.user_id === me ? role : 'monitor');
    return rows.map((row) => (row.role === 'super_admin' ? { ...row, role: inCompany(row) } : row));
  }
  if (table === 'user_roles') return [{ role }];
  if (table === 'company_members') return [{ company_id: companyId }];
  if (table !== 'profiles') return rows;
  const asMember = (row) =>
    'view_all_companies' in row
      ? { ...row, company_id: companyId, view_all_companies: false }
      : row;
  return Array.isArray(rows) ? rows.map(asMember) : asMember(rows);
}

/**
 * Puts the layer on a page. `demo` = `{ appOrigin, part, usersPart, keep, companyId, role, story, platform }`,
 * where `story` is the unit the invented paperwork is about and `platform` asks for the invented
 * GPS inventory.
 * Returns `{ freeze }`: from then on the screen receives nothing new, so no row with real data can
 * be drawn after the masking.
 */
export async function installDemo(page, demo) {
  let frozen = false;
  const underway = new Set();
  let me; // who is signed in, known from the question the app asks about it when it opens
  // Live updates would bring real positions back: the socket never reaches the server.
  await page.routeWebSocket(/\/realtime\/v1\//, () => {});
  const unitByGps = new Map();

  await page.route(/\/rest\/v1\//, async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const table = url.pathname.split('/rest/v1/')[1];
    const method = request.method();
    const verdict = decideVigiliner({
      method,
      url: url.href,
      phase: 'locked',
      appOrigin: demo.appOrigin,
    });
    const isMaskingList = !!request.headers().range;
    if (!verdict.allow || method === 'OPTIONS' || isMaskingList) return route.fallback();
    if (frozen) return; // never answered: the picture is being taken
    const answering = answer({ route, url, table, method });
    underway.add(answering);
    try {
      await answering;
    } finally {
      underway.delete(answering);
    }
  });

  let shownUnits;
  /** The units that stay in the picture: the invented stories happen to them. Read once per page. */
  async function loadUnits(route, url) {
    const units = new URL('/rest/v1/units', url.origin);
    const { companyId, part, keep } = demo;
    units.search = `?select=id,name,plate,type,brand,model&deleted_at=is.null&company_id=eq.${companyId}&order=id`;
    const response = await route.fetch({
      url: units.href,
      method: 'GET',
      postData: '',
      headers: { ...route.request().headers(), accept: 'application/json' },
    });
    if (!response.ok()) throw new Error('No se pudieron leer las unidades de los datos ficticios');
    const all = await response.json();
    const shown = all.filter((unit) => keep.has(unit.id) || share(unit.id) < part);
    return shown.length >= 8 ? shown : all;
  }

  let whoDrives;
  /** Who has each unit: names and units only, and the masking changes both. */
  async function loadDrivers(route, url) {
    const drivers = new URL('/rest/v1/driver_license_status', url.origin);
    drivers.search = `?select=full_name,unit_ids,unit_names&unit_ids=not.is.null&company_id=eq.${demo.companyId}&order=driver_id`;
    const response = await route.fetch({
      url: drivers.href,
      method: 'GET',
      postData: '',
      headers: { ...route.request().headers(), accept: 'application/json' },
    });
    if (!response.ok()) throw new Error('No se pudieron leer los conductores de las unidades');
    return response.json();
  }

  /** The name of the company of the captures: the masking changes it on screen. */
  async function loadCompanyName(route, url) {
    const companies = new URL('/rest/v1/companies', url.origin);
    companies.search = `?select=name&id=eq.${demo.companyId}`;
    const response = await route.fetch({
      url: companies.href,
      method: 'GET',
      postData: '',
      headers: { ...route.request().headers(), accept: 'application/json' },
    });
    if (!response.ok()) throw new Error('No se pudo leer la empresa de los datos ficticios');
    const [company] = await response.json();
    return company.name;
  }

  let platform;
  let companyName;
  let workshop;
  let paperwork;
  let fuel;
  /** The rows of the invented workshop, paperwork or fuel, each built once per page. */
  async function inventedRows({ route, url, table }) {
    const query = url.searchParams;
    const { companyId } = demo;
    const now = Date.now();
    shownUnits ??= loadUnits(route, url);
    const units = await shownUnits;
    if (demo.platform && isPlatformQuestion(table, query)) {
      companyName ??= loadCompanyName(route, url);
      const name = await companyName;
      const { story } = demo;
      platform ??= buildPlatform({ units, companyId, companyName: name, now, story });
      return platformAnswer({ table, query, platform });
    }
    if (isPaperworkQuestion(table)) {
      whoDrives ??= loadDrivers(route, url);
      const drivers = await whoDrives;
      paperwork ??= buildPaperwork({ units, drivers, companyId, now, story: demo.story });
      return paperworkAnswer({ table, query, paperwork });
    }
    if (isFuelQuestion(table, query)) {
      whoDrives ??= loadDrivers(route, url);
      const drivers = await whoDrives;
      fuel ??= buildFuel({ units, drivers, companyId, now, story: demo.story });
      const body = route.request().postDataJSON();
      return fuelAnswer({ table, query, body, fuel });
    }
    workshop ??= buildWorkshop({ units: units.slice(0, 8), companyId, now });
    return workshopAnswer({ table, query, workshop });
  }

  /** Nothing of these modules is asked to production: the answer is made up here. */
  async function answerInvented({ route, url, table, method }) {
    const request = route.request();
    const rows = await inventedRows({ route, url, table });
    const one = request.headers().accept?.includes('vnd.pgrst.object');
    const headers = {
      'access-control-allow-origin': demo.appOrigin,
      'access-control-expose-headers': 'content-range',
      'content-type': 'application/json',
      'content-range': Array.isArray(rows) ? `0-${rows.length}/${rows.length}` : '*/*',
    };
    if (method === 'HEAD') return route.fulfill({ headers });
    return route.fulfill({ headers, json: one && Array.isArray(rows) ? (rows[0] ?? null) : rows });
  }

  const isInvented = (table, query) =>
    (demo.platform && isPlatformQuestion(table, query)) ||
    isPaperworkQuestion(table) ||
    isFuelQuestion(table, query) ||
    isWorkshopQuestion(table, query);
  const answer = (asked) =>
    isInvented(asked.table, asked.url.searchParams) ? answerInvented(asked) : answerFromReal(asked);

  async function answerFromReal({ route, url, table, method }) {
    const complete = completeQuestion(table, url);
    const response = await route.fetch(complete ? { url: complete } : {});
    const headers = { ...response.headers() };
    delete headers['content-encoding'];
    delete headers['content-length'];
    if (headers['content-range']) {
      headers['content-range'] = smallerTotal(headers['content-range'], demo.part);
    }
    if (method === 'HEAD' || !response.ok()) return route.fulfill({ response, headers });

    let real = await response.json();
    if (table.startsWith('rpc/')) {
      return route.fulfill({ response, headers, json: demoReport({ ...demo, rows: real }) });
    }
    const query = url.searchParams;
    if (asksWhoHasEach(table, query)) {
      const units = new URL(url);
      units.pathname = units.pathname.replace(table, 'units');
      units.search = '?select=id&condicion=eq.Assigned&deleted_at=is.null';
      const assigned = await route.fetch({ url: units.href });
      if (assigned.ok()) real = withMissingDrivers(real, await assigned.json());
    }
    if (table === 'unit_gps_assignments' && query.get('unit_id')?.startsWith('eq.')) {
      for (const row of [real].flat()) unitByGps.set(row.gps_device_id, query.get('unit_id'));
    }
    const gps = query.get('gps_device_id')?.slice(3);
    const rows = demoAnswer({
      table,
      query,
      rows: real,
      part: demo.part,
      usersPart: demo.usersPart,
      keep: demo.keep,
      companyId: demo.companyId,
      trailOf: unitByGps.get(gps)?.slice(3) ?? gps,
      now: Date.now(),
    });
    const { role, companyId } = demo;
    if (table === 'user_roles' && query.get('user_id')?.startsWith('eq.')) {
      me = query.get('user_id').slice(3);
    }
    const shown = complete && Array.isArray(rows) ? rows.map(withoutReported) : rows;
    return route.fulfill({
      response,
      headers,
      json: roleAnswer({ table, query, rows: shown, role, companyId, me }),
    });
  }

  return {
    async freeze() {
      frozen = true;
      const finished = Promise.allSettled(underway).then(() => true);
      // The page may close before the wait ends; by then nobody needs its result.
      const tooLong = page.waitForTimeout(10_000).then(
        () => false,
        () => false,
      );
      if (!(await Promise.race([finished, tooLong])))
        throw new Error('la pantalla no terminó de cargar sus datos');
      await page.waitForTimeout(500); // the last answers get drawn
    },
  };
}
