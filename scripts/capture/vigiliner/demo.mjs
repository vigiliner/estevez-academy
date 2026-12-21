// The demonstration layer: what the screens receive in the capture browser is a small fictitious
// fleet, so maps can be seen sharp and no real figure, position or zone is published. It changes
// ANSWERS only, inside this browser: every request is still decided by the write guard, and what
// the guard blocks is never asked here.
//
//  - fleet: a coherent part of the units (the same ones in every table) and totals reduced alike.
//  - places: positions and geofences moved to public spots of central Mexico; client layers out.
//  - status: which units are moving and how fast is made up.
//  - examples: incidents and external drivers, which production does not have yet.
//  - role: the screens as a company admin, monitor or viewer sees them (`shot.role`).
//
// The masking list (./collect.mjs) must read everything as it is: it is recognized by its Range
// header, which the app never sends.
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

/** Made-up movement: about half of the units with GPS are on the road right now. */
function withStatus(unit, now) {
  // Not every screen asks whether the GPS has reported; then the last signal tells.
  const hasSignal = unit.gps_has_reported ?? !!unit.last_seen_at;
  if (!('status' in unit) || !hasSignal) return unit;
  const luck = share(`${unit.id}·status`);
  const active = luck < 0.55;
  const speed = luck < 0.4 ? Math.round(28 + share(`${unit.id}·speed`) * 58) : 0;
  const seen = new Date(now - (active ? luck * 2 : 30 + luck * 300) * MINUTE).toISOString();
  const made = {
    status: active ? 'active' : 'offline',
    speed_kmh: active ? speed : 0,
    engine_off: !active,
    heading: Math.round(share(`${unit.id}·heading`) * 359),
    last_seen_at: seen,
    last_moving_time: seen,
  };
  // Only what the screen asked for.
  return { ...unit, ...Object.fromEntries(Object.entries(made).filter(([key]) => key in unit)) };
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

/** Total of a PostgREST answer ("0-9/482"), reduced like the fleet. */
export function smallerTotal(contentRange, part) {
  const [range, total] = contentRange.split('/');
  if (!/^\d+$/.test(total ?? '') || Number(total) <= KEEP_ALL_BELOW) return contentRange;
  return `${range}/${Math.max(KEEP_ALL_BELOW, Math.round(Number(total) * part))}`;
}

/**
 * The answer the screen gets. `part` is how much of the fleet stays, `keep` the units that must
 * stay (the ones a capture opens) and `trailOf` the unit a GPS belongs to.
 */
export function demoAnswer({ table, query, rows, part, keep, companyId, trailOf, now }) {
  if (table === 'kmz_layers') return [];
  if (table === 'incidents') return query.has('unit_id') ? [] : exampleIncidents(companyId, now);
  if (!Array.isArray(rows)) {
    const [row] = demoAnswer({
      table,
      query,
      rows: [rows],
      part,
      keep,
      companyId,
      trailOf,
      now,
    });
    return row;
  }
  if (table === 'gps_positions') return trailTo(placeOf(trailOf), rows);
  const unitOf = (row) => row?.unit_id ?? row?.id;
  const whole = rows.length <= KEEP_ALL_BELOW || !CUT.has(table);
  const chosen = whole
    ? rows
    : rows.filter((row) => keep.has(unitOf(row)) || share(unitOf(row)) < part);
  const moved = movePlaces(chosen);
  return table === 'units' ? moved.map((unit) => withStatus(unit, now)) : moved;
}

/** Tables that follow the fleet. Catalogs, companies and users stay whole. */
const CUT = new Set([
  'units',
  'unit_gps_assignments',
  'driver_unit_assignments',
  'gps_devices',
  'sim_cards',
  'drivers',
]);

/** Who the session is, as the app asks it when it opens: the answer for another role. */
export function roleAnswer({ table, query, rows, role, companyId }) {
  if (!role || !query.get('user_id')?.startsWith('eq.')) return rows;
  if (table === 'user_roles') return [{ role }];
  if (table === 'company_members') return [{ company_id: companyId }];
  if (table !== 'profiles') return rows;
  const asMember = (row) =>
    'view_all_companies' in row
      ? { ...row, company_id: companyId, view_all_companies: false }
      : row;
  return Array.isArray(rows) ? rows.map(asMember) : asMember(rows);
}

/** Puts the layer on a page. `demo` = `{ appOrigin, part, keep, companyId, role }`. */
export async function installDemo(page, demo) {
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

    const response = await route.fetch();
    const headers = { ...response.headers() };
    delete headers['content-encoding'];
    delete headers['content-length'];
    if (headers['content-range']) {
      headers['content-range'] = smallerTotal(headers['content-range'], demo.part);
    }
    if (method === 'HEAD' || !response.ok()) return route.fulfill({ response, headers });

    const real = await response.json();
    if (table.startsWith('rpc/')) {
      return route.fulfill({ response, headers, json: movePlaces(real) });
    }
    const query = url.searchParams;
    if (table === 'unit_gps_assignments' && query.get('unit_id')?.startsWith('eq.')) {
      for (const row of [real].flat()) unitByGps.set(row.gps_device_id, query.get('unit_id'));
    }
    const gps = query.get('gps_device_id')?.slice(3);
    const rows = demoAnswer({
      table,
      query,
      rows: real,
      part: demo.part,
      keep: demo.keep,
      companyId: demo.companyId,
      trailOf: unitByGps.get(gps)?.slice(3) ?? gps,
      now: Date.now(),
    });
    const { role, companyId } = demo;
    return route.fulfill({
      response,
      headers,
      json: roleAnswer({ table, query, rows, role, companyId }),
    });
  });
}
