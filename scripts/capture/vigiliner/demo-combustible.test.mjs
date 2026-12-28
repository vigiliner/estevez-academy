// Tests of the invented fuel. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildFuel, fuelAnswer, isFuelQuestion } from './demo-combustible.mjs';

const NOW = Date.UTC(2026, 11, 28, 17, 30); // 11:30 in Mexico City
const TODAY = '2026-12-28';
const MODELS = [
  ['Nissan', 'NP300'],
  ['Toyota', 'Hilux'],
  ['Chevrolet', 'Matiz'],
  ['Nissan', 'March'],
  ['RAM', '4000'],
  ['Volvo', 'Camion'],
];
const units = Array.from({ length: 32 }, (_, i) => ({
  id: `u-${i}`,
  name: `EJ-${101 + i}`,
  plate: `P-${i}`,
  type: 'pick-up',
  brand: MODELS[i % MODELS.length][0],
  model: MODELS[i % MODELS.length][1],
}));
const drivers = units.slice(0, 6).map((unit, i) => ({
  full_name: `Conductor ${i}`,
  unit_ids: [unit.id],
  unit_names: [unit.name],
}));
const fuel = buildFuel({ units, drivers, companyId: 'c-1', now: NOW, story: 'u-7' });
const ask = (table, { query = '', ...body } = {}) =>
  fuelAnswer({ table, query: new URLSearchParams(query), body, fuel });
const MONTH = { p_from: '2026-11-29', p_to: TODAY };
const DAY = { p_from: TODAY, p_to: TODAY };
const loadsOf = ({ p_from, p_to }) =>
  ask('rpc/fuel_loads_resolved', {
    p_from: `${p_from}T00:00:00-06:00`,
    p_to: new Date(Date.parse(`${p_to}T00:00:00-06:00`) + 86_400_000).toISOString(),
  });
const total = (list, key) => list.reduce((sum, row) => sum + Number(row[key]), 0);
const near = (a, b, margin = 0.5) => assert.ok(Math.abs(a - b) <= margin, `${a} ≠ ${b}`);

test('every table of the module is answered here, and the others are not', () => {
  const none = new URLSearchParams();
  for (const table of ['fuel_cards', 'fuel_standards', 'odometer_readings', 'rpc/get_unit_km'])
    assert.ok(isFuelQuestion(table, none), table);
  assert.ok(!isFuelQuestion('units', none));
  assert.ok(!isFuelQuestion('projects', new URLSearchParams('select=id,name')));
  assert.ok(isFuelQuestion('projects', new URLSearchParams('select=id,daily_fuel_cap')));
});

test('nothing happened in the future', () => {
  for (const load of loadsOf(MONTH)) assert.ok(Date.parse(load.loaded_at) <= NOW, load.loaded_at);
  for (const r of ask('odometer_readings')) assert.ok(Date.parse(r.read_at) <= NOW, r.read_at);
});

test('the dashboard, the days and the list add up to the same money', () => {
  for (const period of [MONTH, DAY]) {
    const loads = loadsOf(period);
    const [summary] = ask('rpc/get_fuel_summary', period);
    assert.equal(summary.loads_count, loads.length);
    near(summary.amount, total(loads, 'amount'));
    const vehicles = loads.filter((load) => load.usage === 'vehiculo');
    near(total(ask('rpc/get_fuel_daily', period), 'amount_real'), total(vehicles, 'amount'));
    const tanks = loads.filter((load) => load.usage === 'tanque');
    near(total(ask('rpc/get_fuel_tanks', period), 'amount'), total(tanks, 'amount'));
  }
});

test('the light of each unit follows the rule of Vigiliner', () => {
  const rows = ask('rpc/get_fuel_performance', MONTH);
  const lights = new Set(rows.map((row) => row.semaforo));
  assert.deepEqual([...lights].sort(), ['amarillo', 'gris', 'rojo', 'verde']);
  for (const row of rows) {
    if (row.semaforo === 'verde') assert.ok(row.rend_real >= row.min_value);
    if (row.semaforo === 'rojo') assert.ok(row.rend_real < 0.8 * row.min_value);
    if (row.semaforo === 'verde') assert.equal(row.excess_liters, 0);
    if (row.excess_liters > 0) near(row.liters, row.km_unidad / row.min_value + row.excess_liters);
  }
});

test('the unit of the manual is in red, first in the list, for loading twice', () => {
  const [first] = ask('rpc/get_fuel_performance', MONTH);
  assert.equal(first.unit_id, 'u-7');
  assert.equal(first.semaforo, 'rojo');
  assert.match(first.explanation, /^Cargó [\d,]+ L pero el odómetro/);
  const doubles = ask('rpc/get_fuel_load_alerts', MONTH).filter((a) => a.code === 'doble_carga');
  assert.ok(doubles.length >= 3);
  assert.ok(doubles.every((alert) => alert.unit_id === 'u-7'));
});

test('the days of a unit add up to its period', () => {
  const daily = ask('rpc/get_unit_km_daily', MONTH);
  for (const row of ask('rpc/get_unit_km', MONTH).filter((r) => r.km_source === 'tablero')) {
    const days = daily.filter((d) => d.unit_id === row.unit_id);
    assert.equal(total(days, 'advance'), row.advance, row.unit_name);
    assert.equal(row.end_value - row.start_value, row.advance);
  }
});

test('today, the first thing three screens show, has something to look at', () => {
  assert.ok(loadsOf(DAY).length >= 8);
  const codes = new Set(ask('rpc/get_fuel_load_alerts', DAY).map((alert) => alert.code));
  assert.ok(codes.size >= 2, [...codes].join());
  assert.ok(ask('rpc/get_fuel_performance', DAY).length >= 8);
});

test('a load without a unit gets its suggestion', () => {
  const ids = loadsOf(MONTH).map((load) => load.id);
  const suggested = ask('rpc/fuel_load_suggestions', { p_load_ids: ids });
  assert.ok(suggested.length > 0);
  const loads = new Map(loadsOf(MONTH).map((load) => [load.id, load]));
  for (const s of suggested) assert.equal(loads.get(s.load_id).unit_id, null);
});

test('the cards have every kind of link, and the filters of the screen work', () => {
  const states = new Set(ask('fuel_cards').map((card) => card.link_status));
  for (const state of ['confirmada', 'manual', 'sugerida', 'revision', 'sin_unidad'])
    assert.ok(states.has(state), state);
  assert.equal(ask('fuel_cards', { query: 'usage=eq.tanque' }).length, 2);
  assert.equal(new Set(ask('fuel_cards').map((card) => card.card_number)).size, 39);
});

test('a tool registered as a unit has no card, no loads and no standard', () => {
  const tool = { ...units[0], id: 'tool', name: 'EJ-900', brand: 'Herramientas', model: 'X-20' };
  const withTool = buildFuel({ units: [...units, tool], drivers, companyId: 'c-1', now: NOW });
  assert.ok(withTool.tables.fuel_cards.every((card) => card.unit_id !== 'tool'));
  assert.ok(withTool.tables.fuel_standards.every((row) => row.model_key !== 'X20'));
  assert.ok(withTool.controls.every((row) => row.unit_id !== 'tool'));
});

test('the controls say what is missing, and nothing when all is right', () => {
  const rows = ask('rpc/get_fuel_card_controls');
  assert.ok(rows.some((row) => !row.issues.length));
  assert.ok(rows.some((row) => row.issues[0]?.code === 'sin_captura'));
  for (const row of rows)
    if (!row.issues.length) assert.ok(row.max_liters > 0 && row.min_minutes_between >= 60);
});
