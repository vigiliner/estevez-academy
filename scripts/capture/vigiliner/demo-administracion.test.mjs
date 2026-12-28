import assert from 'node:assert/strict';
import test from 'node:test';
import { buildPlatform, isPlatformQuestion, platformAnswer } from './demo-administracion.mjs';

const units = Array.from({ length: 40 }, (_, i) => ({ id: `u${i}`, name: `N${i}`, plate: null }));
const now = Date.parse('2026-12-28T15:00:00Z');
const build = (more = {}) =>
  buildPlatform({ units, companyId: 'c', companyName: 'C', now, story: 'u7', ...more });
const ask = (table, query = '') =>
  platformAnswer({ table, query: new URLSearchParams(query), platform: build() });

test('a device is Asignado exactly when a unit has it, and each unit has one', () => {
  const active = ask('unit_gps_assignments', 'unassigned_at=is.null');
  const used = new Set(active.map((row) => row.gps_device_id));
  for (const device of ask('gps_devices')) {
    assert.equal(device.status === 'assigned', used.has(device.id), device.physical_number);
  }
  assert.equal(used.size, active.length);
  assert.equal(new Set(active.map((row) => row.unit_id)).size, active.length);
});

test('every line named by a device exists, and only one device has none', () => {
  const lines = new Set(ask('sim_cards').map((line) => line.id));
  const without = ask('gps_devices').filter((device) => !device.sim_card_id);
  assert.equal(without.length, 1);
  for (const { sim_card_id: line } of ask('gps_devices')) assert.ok(!line || lines.has(line));
});

test('the unit of the story has the first device and the commands', () => {
  const [first] = ask('gps_devices');
  const own = ask('unit_gps_assignments', 'unassigned_at=is.null&unit_id=eq.u7');
  assert.equal(own.length, 1);
  assert.equal(own[0].gps_device_id, first.id);
  assert.ok(ask('remote_commands').every((command) => command.unit_id === 'u7'));
});

test('the log also keeps the delivery that was closed', () => {
  const log = ask('unit_gps_assignments');
  assert.equal(log.filter((row) => row.unassigned_at).length, 1);
  assert.deepEqual(
    log.map((row) => row.assigned_at),
    log.map((row) => row.assigned_at).toSorted((a, b) => b.localeCompare(a)),
  );
});

test('physical numbers and IMEI never repeat, also with a small fleet', () => {
  const { devices } = build({ units: units.slice(0, 9), story: undefined });
  assert.equal(new Set(devices.map((d) => d.physical_number)).size, devices.length);
  assert.equal(new Set(devices.map((d) => d.imei)).size, devices.length);
  assert.equal(devices.filter((d) => d.status === 'assigned').length, 9);
});

test('only the names of the invented staff are answered here, never the real users', () => {
  const [{ user_id: staff }] = ask('profiles');
  const asks = (query) => isPlatformQuestion('profiles', new URLSearchParams(query));
  assert.ok(asks(`user_id=in.(${staff})`));
  assert.ok(!asks('select=user_id,full_name'));
  assert.ok(!asks('user_id=eq.7b0d2f4e-1111-4222-8333-444455556666'));
  assert.ok(!isPlatformQuestion('units', new URLSearchParams('')));
});

test('each command says where the unit was: the oldest ones, in another state', () => {
  const at = (command) => {
    const [row] = ask('gps_positions', `event_time=lte.${command.issued_at}&event_time=gte.2020`);
    return row.latitude;
  };
  const commands = ask('remote_commands');
  assert.notEqual(at(commands[0]), at(commands.at(-1)));
  assert.equal(at(commands.at(-2)), at(commands.at(-1)));
});

test('a unit without signal is not also back, and the unit of the story always reports', () => {
  const blind = ask('units', 'last_seen_at=lt.2026-12-28').map((unit) => unit.id);
  const back = ask('rpc/get_gps_gaps').map((gap) => gap.unit_id);
  assert.ok(blind.length > 3 && back.length > 3);
  assert.equal(new Set([...blind, ...back]).size, blind.length + back.length);
  assert.ok(![...blind, ...back].includes('u7'));
});

test('every silence lasts more than an hour and ends before now', () => {
  for (const gap of ask('rpc/get_gps_gaps')) {
    const [from, to] = [gap.gap_start, gap.gap_end].map((at) => Date.parse(at));
    assert.ok(to - from > 3_600_000 && to < now, gap.gap_start);
  }
});

test('only the commands of the engine are ever confirmed', () => {
  for (const { command, status, acknowledged_at: answered } of ask('remote_commands')) {
    assert.ok(status !== 'acknowledged' || command.startsWith('engine_'), command);
    assert.equal(status === 'acknowledged', !!answered);
  }
});

test('the unit of the story already had its device when each command was sent', () => {
  const [{ assigned_at: since }] = ask('unit_gps_assignments', 'unit_id=eq.u7');
  assert.ok(ask('remote_commands').every((command) => command.issued_at > since));
});

test('no unit and no device has two deliveries at the same time', () => {
  const log = ask('unit_gps_assignments');
  const until = (row) => row.unassigned_at ?? '9999';
  for (const key of ['unit_id', 'gps_device_id']) {
    for (const a of log)
      for (const b of log)
        if (a !== b && a[key] === b[key])
          assert.ok(until(a) <= b.assigned_at || until(b) <= a.assigned_at, a[key]);
  }
});
