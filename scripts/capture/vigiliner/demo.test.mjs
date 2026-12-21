// Tests of the demonstration layer, with invented data. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  demoAnswer,
  movePlaces,
  placeOf,
  roleAnswer,
  share,
  smallerTotal,
  trailTo,
  zoneOf,
} from './demo.mjs';

const NOW = Date.UTC(2026, 11, 21, 18);
const REAL = { latitude: 24.0277, longitude: -104.6532 };
const fleet = Array.from({ length: 200 }, (_, i) => ({
  id: `u-${i}`,
  ...REAL,
  status: 'offline',
  speed_kmh: 0,
  gps_has_reported: i % 4 > 0,
}));
const ask = (table, rows, more = {}) =>
  demoAnswer({
    table,
    rows,
    query: new URLSearchParams(more.query),
    part: 0.15,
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
  assert.ok(units.filter((unit) => !unit.gps_has_reported).every((u) => u.status === 'offline'));
  assert.ok(units.every((unit) => !('heading' in unit)));
  const seen = fleet.slice(0, 20).map(({ id, status }) => ({ id, status, last_seen_at: 'x' }));
  assert.ok(ask('units', seen).some((unit) => unit.status === 'active'));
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

test('a role changes only who the session is, never the list of users', () => {
  const own = new URLSearchParams('user_id=eq.me');
  const as = (table, rows, query = own) =>
    roleAnswer({ table, query, rows, role: 'monitor', companyId: 'c-1' });
  assert.deepEqual(as('user_roles', [{ role: 'super_admin' }]), [{ role: 'monitor' }]);
  assert.deepEqual(as('company_members', []), [{ company_id: 'c-1' }]);
  assert.equal(as('profiles', { company_id: null, view_all_companies: true }).company_id, 'c-1');
  const users = [{ role: 'super_admin' }, { role: 'viewer' }];
  assert.equal(as('user_roles', users, new URLSearchParams()), users);
});
