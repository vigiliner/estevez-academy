// The invented GPS inventory of the screenshots: devices, phone lines, who received each one and
// the commands sent to the unit of the story. The real lists cannot be cut in parts without
// breaking them (a GPS "Asignado" with no unit), and the physical number printed on each device is
// a client's. Used only by the captures that ask for it (`platform: true` in ./shots.mjs).
//
// Units keep their real id and name: the masking (./collect.mjs) changes them on screen.
import { FAKE_PEOPLE } from '../fake-data.mjs';

const HOUR = 3_600_000;
const DAY = 24 * HOUR;

const id = (group, n) =>
  `00000000-0000-4000-8${group.toString(16).padStart(3, '0')}-${String(n).padStart(12, '0')}`;

/** The people of the platform who hand over and receive devices. */
const STAFF = [30, 31, 32].map((person, i) => ({
  user_id: id(1, i + 1),
  full_name: FAKE_PEOPLE[person],
  email: null,
}));

const MODELS = ['GV55W', 'GV55W', 'GV57MG', 'GV55W'];
const IN_USE = 26;
const IN_STOCK = 6;

/** Physical number of a device and of its line: in order, as labels printed at home. */
const deviceNumber = (i) => `GPS-${String(i + 1).padStart(2, '0')}`;
const lineNumber = (i) => `SIM-${String(i + 1).padStart(2, '0')}`;

function buildDevice(i, unit, companyId) {
  return {
    id: id(2, i + 1),
    imei: `86${String(i + 1).padStart(13, '0')}`,
    brand: 'Queclink',
    model: MODELS[i % MODELS.length],
    status: unit ? 'assigned' : 'stock',
    // The last one in stock still has no line: its "Prueba" button is off.
    sim_card_id: i === IN_USE + IN_STOCK - 1 ? null : id(3, i + 1),
    company_id: unit ? companyId : null,
    battery: unit ? 100 - ((i * 3) % 9) : 82 - i,
    physical_number: deviceNumber(i),
  };
}

function buildLine(i) {
  return {
    id: id(3, i + 1),
    msisdn: `+52 55 0000 ${String(i + 1).padStart(4, '0')}`,
    iccid: `8952${String(i + 1).padStart(15, '0')}`,
    carrier: i % 5 === 3 ? 'AT&T' : 'Telcel',
    plan: i % 5 === 3 ? 'Plan IoT' : 'M2M W5',
    status: 'active',
    notes: null,
    physical_number: lineNumber(i),
  };
}

/**
 * What a person did with the unit of the story, from the newest: hours ago, seconds to answer and
 * who. Only the engine is ever confirmed: the GPS does not tell that it did the others.
 */
const COMMANDS = [
  ['request_position', 'timeout', 3, null, 0],
  ['engine_on', 'acknowledged', 26, 11, 1],
  ['engine_off', 'acknowledged', 27, 16, 1],
  ['request_position', 'timeout', 28, null, 1],
  ['alarm_on', 'timeout', 52, null, 0],
  ['engine_on', 'acknowledged', 74, 14, 2],
  ['engine_off', 'failed', 98, null, 2],
  ['device_reboot', 'timeout', 99, null, 2],
];

/** Units with no signal right now: hours in silence, speed, volts of the battery, engine locked. */
const BLIND = [
  [38, 0, 0.2, false],
  [16.4, 0, 12.4, true],
  [9.2, 0, 12.6, false],
  [6.7, 64, 0, false],
  [3.1, 0, 12.5, false],
  [1.4, 52, 13.9, false],
];
/** Silences of the week that already ended: hours ago they began, how long, and the same signals. */
const GAPS = [
  [150, 15.5, 0, 0.1, false],
  [122, 13.2, 0, 12.3, true],
  [101, 8.6, 0, 12.5, false],
  [80, 6.3, 0, 0, false],
  [74, 4.8, 71, 13.8, false],
  [55, 3.5, 0, 12.6, false],
  [47, 2.9, 0, 12.4, false],
  [30, 1.9, 58, 13.7, false],
  [22, 1.3, 0, 12.7, false],
];

/** Public avenues and highways of central Mexico. */
const PLACES = [
  [19.0433, -98.1983],
  [20.5888, -100.3899],
  [19.3467, -99.1617],
  [20.1011, -98.7591],
  [19.2923, -99.6557],
  [18.9242, -99.2216],
];

const operator = (i) => (i % 3 === 2 ? null : FAKE_PEOPLE[20 + i]);

/** The two lists of "Desconexiones". The unit of the story is not in them: it works well. */
function buildSilences({ fleet, companyName, now }) {
  const others = fleet.slice(1);
  const iso = (hoursAgo) => new Date(now - hoursAgo * HOUR).toISOString();
  const blind = BLIND.slice(0, others.length).map(([hours, speed, volts, off], i) => ({
    id: others[i].id,
    name: others[i].name,
    plate: others[i].plate,
    type: others[i].type,
    last_seen_at: iso(hours),
    last_seen_driver_name: operator(i),
    latitude: PLACES[i % PLACES.length][0],
    longitude: PLACES[i % PLACES.length][1],
    speed_kmh: speed,
    external_voltage: volts,
    engine_off: off,
    companies: { name: companyName },
    unit_gps_assignments: [{ unassigned_at: null }],
  }));
  // These units are back, so they are not among the ones without signal.
  const back = others.slice(BLIND.length);
  const gaps = GAPS.slice(0, back.length).map(([start, hours, speed, volts, off], i) => ({
    unit_id: back[i].id,
    unit_name: back[i].name,
    unit_type: back[i].type,
    plate: back[i].plate,
    company_name: companyName,
    driver_name: operator(i + 1),
    gps_device_id: id(2, i + BLIND.length + 2),
    gap_start: iso(start),
    gap_end: iso(start - hours),
    last_latitude: PLACES[(i + 2) % PLACES.length][0],
    last_longitude: PLACES[(i + 2) % PLACES.length][1],
    last_speed_kmh: speed,
    last_external_voltage: volts,
    last_engine_off: off,
    unit_last_seen_at: iso(0.05),
  }));
  return { blind, gaps: gaps.sort((a, b) => b.gap_start.localeCompare(a.gap_start)) };
}

const day = (time) => new Date(time).toISOString().slice(0, 10);

/**
 * `units` = the units that stay in the picture; `story`, the one of the manual, goes first. A unit
 * has one device at most, so with a small fleet there are fewer devices in use.
 */
export function buildPlatform({ units, companyId, companyName, now, story }) {
  const fleet = [...units].sort((a, b) => (b.id === story) - (a.id === story)).slice(0, IN_USE);
  const owners = [...fleet, ...Array.from({ length: IN_STOCK }, () => null)];
  const devices = owners.map((unit, i) =>
    buildDevice(unit ? i : IN_USE + (i - fleet.length), unit, companyId),
  );
  const lines = Array.from({ length: IN_USE + IN_STOCK + 2 }, (_, i) => buildLine(i));
  lines[lines.length - 1].status = 'inactive';
  const lineOf = new Map(lines.map((line) => [line.id, line]));

  const delivery = (unit, device, at, n) => ({
    id: id(4, n),
    unit_id: unit.id,
    gps_device_id: device.id,
    assigned_at: new Date(at).toISOString(),
    unassigned_at: null,
    assigned_by: STAFF[0].user_id,
    delivered_at: day(at),
    delivered_to_name: STAFF[1 + (n % 2)].full_name,
    gps_devices: {
      imei: device.imei,
      physical_number: device.physical_number,
      sim_card_id: device.sim_card_id,
    },
    sim_cards: lineOf.get(device.sim_card_id) ?? null,
    units: {
      name: unit.name,
      plate: unit.plate,
      photo_path: null,
      companies: { name: companyName },
    },
  });
  // Three devices a day at most, as they are really installed. The unit of the story has had its own
  // for a month, so every command of the week knows where it was.
  const daysAgo = (i) => (i === 0 ? 31 : 3 + Math.floor((i - 1) / 3) * 4);
  const current = fleet.map((unit, i) => delivery(unit, devices[i], now - daysAgo(i) * DAY, i + 1));
  // One device changed units: its first delivery closed the day its old unit received another.
  const closed = fleet.length > 5 && {
    ...delivery(fleet[5], devices[2], now - 11 * DAY, 90),
    unassigned_at: new Date(now - daysAgo(5) * DAY).toISOString(),
  };
  const assignments = [...current, ...(closed ? [closed] : [])].sort((a, b) =>
    b.assigned_at.localeCompare(a.assigned_at),
  );

  const manual = fleet.slice(6, 12).map((unit, i) => {
    const row = delivery(unit, devices[i + 6], now - (40 + i * 6) * DAY, 100 + i);
    return { ...row, created_at: row.assigned_at, created_by: STAFF[0].user_id };
  });

  const commands = COMMANDS.map(([command, status, hours, answer, who], i) => {
    const at = now - hours * HOUR - i * 137_000;
    return {
      id: id(5, i + 1),
      unit_id: fleet[0]?.id,
      command,
      status,
      issued_at: new Date(at).toISOString(),
      acknowledged_at: answer ? new Date(at + answer * 1000).toISOString() : null,
      issued_by: STAFF[who].user_id,
    };
  });
  // The first page of the inventory shows both kinds: in use and available.
  const [ready, noLine] = [devices[fleet.length], devices.at(-1)];
  const [first, ...others] = devices.filter((device) => device !== ready && device !== noLine);
  const listed = [first, ready, noLine, ...others];

  const silences = buildSilences({ fleet, companyName, now });
  return { devices: listed, lines, assignments, manual, commands, staff: STAFF, ...silences };
}

/** The client companies: how many there are, and of what size, is a real figure too. */
const COMPANIES = [
  ['Empresa Ejemplo 5', 'company', 'Pro', 'active', 18, 4, 1, '2026-11-09'],
  ['Persona Ejemplo', 'individual', 'Starter', 'active', 2, 1, 1, '2026-10-21'],
  ['Empresa Ejemplo 3', 'company', 'Pro', 'suspended', 9, 3, 1, '2026-09-02'],
  ['Empresa Ejemplo 2', 'company', 'Enterprise', 'active', 46, 8, 2, '2026-06-26'],
  ['Empresa Ejemplo 1', 'company', 'Enterprise', 'active', 24, 5, 1, '2026-05-14'],
].map(([name, type, plan, status, units, users, admins, created], i) => ({
  id: `${(0xa1b2c3d0 + i).toString(16)}-0000-4000-8000-000000000000`,
  name,
  account_type: type,
  plan,
  status,
  units_count: units,
  users_count: users,
  admins_count: admins,
  created_at: `${created}T16:00:00Z`,
  logo_path: null,
  odoo_managed_drivers: false,
}));

const GAPS_REPORT = 'rpc/get_gps_gaps';
const INVENTORY = new Set([
  GAPS_REPORT,
  'company_stats',
  'gps_devices',
  'sim_cards',
  'gps_manual_deliveries',
  'remote_commands',
  'gps_positions',
]);

/** Where the unit was when each command left: two public avenues, never a client's address. */
const positionOf = (query, commands) => {
  const before = query.getAll('event_time').find((limit) => limit.startsWith('lte.'));
  const older = before && before.slice(4) <= commands.at(-2).issued_at;
  const [latitude, longitude] = older ? [20.5888, -100.3899] : [19.3467, -99.1617];
  return [{ latitude, longitude, event_time: before?.slice(4) ?? commands[0].issued_at }];
};

/** "Sin señal ahora": the units whose last signal is older than an hour. */
const asksForSilent = (table, query) =>
  table === 'units' && !!query.get('last_seen_at')?.startsWith('lt.');

/** The names of the invented staff are asked by their invented ids. */
const asksForStaff = (table, query) =>
  table === 'profiles' && !!query.get('user_id')?.includes(STAFF[0].user_id.slice(0, 23));

export function isPlatformQuestion(table, query) {
  return (
    INVENTORY.has(table) ||
    table === 'unit_gps_assignments' ||
    asksForStaff(table, query) ||
    asksForSilent(table, query)
  );
}

/** Vigiliner asks either for the assignments in force or, in the log, for all of them. */
function assignmentsFor(query, assignments) {
  const unit = query.get('unit_id')?.replace(/^eq\./, '');
  return assignments.filter(
    (row) =>
      (query.get('unassigned_at') !== 'is.null' || !row.unassigned_at) &&
      (!unit || row.unit_id === unit),
  );
}

export function platformAnswer({ table, query, platform }) {
  if (table === 'gps_devices') return platform.devices;
  if (table === 'sim_cards') return platform.lines;
  if (table === 'gps_manual_deliveries') return platform.manual;
  if (table === 'company_stats') return COMPANIES;
  if (table === GAPS_REPORT) return platform.gaps;
  if (table === 'units') return platform.blind;
  if (table === 'remote_commands') return platform.commands;
  if (table === 'gps_positions') return positionOf(query, platform.commands);
  if (table === 'profiles') return platform.staff;
  return assignmentsFor(query, platform.assignments);
}
