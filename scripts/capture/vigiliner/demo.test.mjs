// Tests of the demonstration layer, with invented data. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  completeQuestion,
  demoAnswer,
  demoReport,
  growthDates,
  installDemo,
  movePlaces,
  placeOf,
  roleAnswer,
  share,
  smallerTotal,
  trailTo,
  zoneOf,
  withMissingDrivers,
} from './demo.mjs';

const NOW = Date.UTC(2026, 11, 21, 18);
const REAL = { latitude: 24.0277, longitude: -104.6532 };
const fleet = Array.from({ length: 200 }, (_, i) => ({
  id: `u-${i}`,
  ...REAL,
  status: i % 5 ? 'idle' : 'offline',
  speed_kmh: 0,
  gps_has_reported: i % 4 > 0,
}));
const ask = (table, rows, more = {}) =>
  demoAnswer({
    table,
    rows,
    query: new URLSearchParams(more.query),
    part: 0.15,
    usersPart: 0.5,
    keep: new Set(more.keep),
    companyId: 'c-1',
    trailOf: 'u-7',
    now: NOW,
  });

test('no real position survives, at any depth, and empty ones stay empty', () => {
  const moved = movePlaces([
    { id: 'a', ...REAL, last: { last_latitude: 24.1, last_longitude: -104.2 } },
    { id: 'b', latitude: null, longitude: null },
  ]);
  assert.doesNotMatch(JSON.stringify(moved), /24\.|104\./);
  assert.deepEqual([moved[0].latitude, moved[0].longitude], placeOf('a'));
  assert.equal(moved[1].latitude, null);
});

test('the fleet is smaller, and every table keeps the same units', () => {
  const units = ask('units', fleet);
  assert.ok(units.length > 10 && units.length < 60, `${units.length}`);
  const links = ask(
    'unit_gps_assignments',
    fleet.map((unit) => ({ id: `x-${unit.id}`, unit_id: unit.id })),
  );
  assert.deepEqual(
    links.map((link) => link.unit_id),
    units.map((unit) => unit.id),
  );
  const missing = fleet.find((unit) => share(unit.id) >= 0.15).id;
  assert.ok(ask('units', fleet, { keep: [missing] }).some((unit) => unit.id === missing));
});

test('the movement is made up, only for units with GPS and only in the asked columns', () => {
  const units = ask('units', fleet.slice(0, 20));
  assert.ok(units.some((unit) => unit.status === 'active' && unit.speed_kmh > 0));
  assert.ok(units.filter((unit) => !unit.gps_has_reported).every((u) => u.status !== 'active'));
  assert.ok(units.every((unit) => !('heading' in unit)));
  // "Sin GPS" is exactly who has no GPS: a stopped unit is never shown as if it had none.
  assert.deepEqual(
    units.map((unit) => unit.status === 'offline'),
    fleet.slice(0, 20).map((unit) => unit.status === 'offline'),
  );
});

test('a dashboard that forgets to ask about the GPS counts the same active units', () => {
  const url = (select) => new URL(`https://x.test/rest/v1/units?select=${select}`);
  const complete = completeQuestion('units', url('id,type,status'));
  assert.equal(new URL(complete).searchParams.get('select'), 'id,type,status,gps_has_reported');
  assert.equal(completeQuestion('units', url('id,status,gps_has_reported')), null);
  assert.equal(completeQuestion('units', url('id,name')), null);
  assert.equal(completeQuestion('drivers', url('id,status')), null);
});

test('people, pending odometers and company totals are reduced too', () => {
  const people = Array.from({ length: 60 }, (_, i) => ({ user_id: `p-${i}`, role: 'viewer' }));
  const profiles = ask('profiles', people);
  assert.ok(profiles.length > 15 && profiles.length < 45, `${profiles.length}`);
  assert.deepEqual(ask('user_roles', people), profiles);
  assert.ok(
    ask(
      'user_roles',
      people.map(({ role }) => ({ role })),
    ).length < 60,
  );
  assert.equal(ask('profiles', people, { query: 'user_id=in.(p-1,p-2)' }).length, 60);

  const pending = ask(
    'unit_odometer_worklist',
    fleet.map(({ id }) => ({ unit_id: id })),
  );
  assert.deepEqual(
    pending.map((row) => row.unit_id),
    ask('units', fleet).map((unit) => unit.id),
  );
  const [stats] = ask('company_stats', [{ units_count: 200, users_count: 30, admins_count: 1 }]);
  assert.deepEqual(stats, { units_count: 30, users_count: 15, admins_count: 1 });
});

test('an active unit always moves, and every row of the dashboard has a plate', () => {
  const units = ask('units', fleet);
  assert.ok(units.filter((unit) => unit.status === 'active').every((unit) => unit.speed_kmh > 3));
  const [row] = ask('units', [{ id: 'u-1', plate: null, status: 'idle' }]);
  assert.match(row.plate, /^ZZX-\d{3}-A$/);
  const [listed] = ask('units', [{ id: 'u-1', name: 'x', plate: null }]);
  assert.equal(listed.plate, null, 'the list of units says who has no plate');
});

test('an assigned unit always shows a driver, and a real one is never replaced here', () => {
  const [shared, own] = ask('driver_unit_assignments', [
    { unit_id: 'u-1', role: 'titular', driver_name_fallback: null, drivers: null },
    { unit_id: 'u-2', role: 'titular', driver_name_fallback: null, drivers: { full_name: 'X Y' } },
  ]);
  assert.match(shared.driver_name_fallback, /\S+ \S+/);
  assert.equal(own.driver_name_fallback, null);
});

test('units marked as assigned without a record of who has them get a driver too', () => {
  const kept = { unit_id: 'u-1', role: 'titular', drivers: { full_name: 'X Y' } };
  const rows = withMissingDrivers([kept], [{ id: 'u-1' }, { id: 'u-2' }]);
  assert.equal(rows.length, 2);
  assert.equal(rows[0], kept);
  const shown = ask('driver_unit_assignments', rows);
  assert.match(shown[1].driver_name_fallback, /\S+ \S+/);
});

test('external drivers get examples, and a company never lists people of the platform', () => {
  const drivers = ask('drivers', [], { query: 'kind=eq.externo' });
  assert.equal(drivers.length, 6);
  assert.ok(drivers.every((driver) => driver.company_id === 'c-1' && driver.full_name));
  assert.deepEqual(ask('drivers', [], { query: 'kind=eq.interno' }), []);

  const roles = [
    { user_id: 'me', role: 'super_admin' },
    { user_id: 'a', role: 'super_admin' },
    { user_id: 'b', role: 'viewer' },
  ];
  const asked = { table: 'user_roles', query: new URLSearchParams(), rows: roles, me: 'me' };
  const seen = roleAnswer({ ...asked, role: 'company_admin', companyId: 'c-1' });
  assert.deepEqual(
    seen.map((row) => row.role),
    ['company_admin', 'monitor', 'viewer'],
  );
  assert.deepEqual(roleAnswer(asked), roles, 'the platform panel sees them as they are');
});

test('reports and the units of each driver follow the same fleet', () => {
  const units = ask('units', fleet).map((unit) => unit.id);
  const rows = fleet.map(({ id }) => ({ unit_id: id, latitude: 25.5, longitude: -103.4 }));
  const report = demoReport({ rows, part: 0.15, keep: new Set() });
  assert.deepEqual(
    report.map((row) => row.unit_id),
    units,
  );
  assert.ok(report.every((row) => row.latitude !== 25.5));
  assert.deepEqual(demoReport({ rows: 7, part: 0.15, keep: new Set() }), 7);

  const page = fleet.slice(0, 15).map(({ id }) => ({ unit_id: id, driver_id: `d-${id}` }));
  const shown = ask('driver_unit_assignments', page, { query: 'driver_id=in.(d-1,d-2)' });
  assert.ok(shown.every((row) => units.includes(row.unit_id)));
});

test('the growth chart has made-up dates, within the last months', () => {
  const real = Array.from({ length: 40 }, () => ({ created_at: '2026-08-01T00:00:00Z' }));
  const dates = ask('profiles', real, { query: 'select=created_at' });
  assert.deepEqual(dates, growthDates(20, NOW));
  assert.ok(dates.every(({ created_at: at }) => Date.parse(at) <= NOW));
  assert.ok(dates.every(({ created_at: at }) => Date.parse(at) > NOW - 151 * 24 * 3_600_000));
});

/** A page that only keeps the route handler, to call it by hand. */
function fakePage() {
  const page = {
    routeWebSocket: async () => {},
    route: async (_url, handler) => (page.handler = handler),
    waitForTimeout: () => new Promise((done) => setTimeout(done, 1)),
  };
  return page;
}
function fakeRoute(headers = {}, method = 'GET') {
  const calls = [];
  return {
    calls,
    request: () => ({
      url: () => 'https://db.test/rest/v1/geofences?select=id',
      method: () => method,
      headers: () => headers,
    }),
    fallback: () => calls.push('fallback'),
    fetch: async () => ({ ok: () => true, headers: () => ({}), json: async () => [{ id: 'g' }] }),
    fulfill: () => calls.push('fulfill'),
  };
}

test('once frozen, the screen receives nothing; the masking list and the guard still work', async () => {
  const page = fakePage();
  const { freeze } = await installDemo(page, {
    appOrigin: 'https://app.test',
    part: 0.15,
    usersPart: 0.5,
    keep: new Set(),
    companyId: 'c-1',
  });
  const [before, after, list, write] = [
    fakeRoute(),
    fakeRoute(),
    fakeRoute({ range: '0-999' }),
    fakeRoute({}, 'PATCH'),
  ];
  const pending = page.handler(before);
  await freeze();
  await pending;
  assert.deepEqual(before.calls, ['fulfill'], 'what was on its way arrives first');
  for (const route of [after, list, write]) await page.handler(route);
  assert.deepEqual(after.calls, []);
  assert.deepEqual(list.calls, ['fallback']);
  assert.deepEqual(write.calls, ['fallback'], 'the guard decides every write');
});

test('totals are reduced; small ones and unknown ones are not', () => {
  assert.equal(smallerTotal('0-9/480', 0.15), '0-9/72');
  assert.equal(smallerTotal('*/12', 0.15), '*/12');
  assert.equal(smallerTotal('0-9/*', 0.15), '0-9/*');
});

test('geofences, trails, client layers and incidents are fictitious', () => {
  const [zone] = ask('geofences', [{ id: 'g', polygon: [[-104.6, 24.0]] }]);
  assert.deepEqual(zone.polygon, zoneOf('g'));
  assert.equal(zone.polygon.length, 6);
  const trail = ask('gps_positions', [REAL, REAL]);
  assert.deepEqual([trail[0].latitude, trail[0].longitude], placeOf('u-7'));
  assert.deepEqual(trail, trailTo(placeOf('u-7'), [REAL, REAL]));
  assert.deepEqual(ask('kmz_layers', [{ id: 'k' }]), []);
  assert.ok(ask('incidents', [{ title: 'Real' }]).every((item) => item.title !== 'Real'));
  assert.deepEqual(ask('incidents', [], { query: 'unit_id=eq.u-1' }), []);
});

test('a role changes who the session is, never the list of a table that is not about roles', () => {
  const own = new URLSearchParams('user_id=eq.me');
  const as = (table, rows, query = own) =>
    roleAnswer({ table, query, rows, role: 'monitor', companyId: 'c-1' });
  assert.deepEqual(as('user_roles', [{ role: 'super_admin' }]), [{ role: 'monitor' }]);
  assert.deepEqual(as('company_members', []), [{ company_id: 'c-1' }]);
  assert.equal(as('profiles', { company_id: null, view_all_companies: true }).company_id, 'c-1');
  const users = [{ full_name: 'x' }, { full_name: 'y' }];
  assert.equal(as('profiles', users, new URLSearchParams()), users);
});
