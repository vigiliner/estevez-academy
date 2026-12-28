// Tests of the invented paperwork. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  addMonths,
  buildPaperwork,
  isPaperworkQuestion,
  paperworkAnswer,
  procedureStatus,
} from './demo-tramites.mjs';

const NOW = Date.UTC(2026, 11, 28, 18);
const TODAY = '2026-12-28';
const units = Array.from({ length: 24 }, (_, i) => ({
  id: `u-${i}`,
  name: `EJ-${101 + i}`,
  plate: `P-${i}`,
  type: ['pick-up', 'van', 'camion'][i % 3],
}));
const drivers = units.slice(0, 4).map((unit, i) => ({
  full_name: `Conductor ${i}`,
  unit_ids: [unit.id],
  unit_names: [unit.name],
}));
const paperwork = buildPaperwork({ units, drivers, companyId: 'c-1', now: NOW });
const ask = (table, query = '') =>
  paperworkAnswer({ table, query: new URLSearchParams(query), paperwork });

test('every table of the module is answered here, and the others are not', () => {
  for (const table of [
    'procedure_types',
    'unit_procedures',
    'unit_procedure_status',
    'driver_license_status',
    'rpc/tramites_dashboard',
  ]) {
    assert.ok(isPaperworkQuestion(table), table);
  }
  assert.ok(!isPaperworkQuestion('units'));
  assert.ok(!isPaperworkQuestion('drivers'));
});

test('the status follows the rule of Vigiliner', () => {
  const until = (expires_at) => procedureStatus({ expires_at }, 30, TODAY);
  assert.equal(procedureStatus(undefined, 30, TODAY), 'sin_registro');
  assert.equal(until(null), 'sin_vencimiento');
  assert.equal(until('2026-12-27'), 'vencido');
  assert.equal(until(TODAY), 'proximo');
  assert.equal(until('2027-01-27'), 'proximo');
  assert.equal(until('2027-01-28'), 'vigente');
});

test('months keep the last day of a shorter month', () => {
  assert.equal(addMonths('2026-08-31', 6), '2027-02-28');
  assert.equal(addMonths('2027-01-09', -12), '2026-01-09');
});

test('nothing was done in the future', () => {
  for (const p of paperwork.unit_procedures) assert.ok(p.done_at <= TODAY, p.reference);
});

test('the dashboard counts what the lists show', () => {
  const { dashboard } = paperwork;
  const rows = ask('unit_procedure_status');
  const count = (status) => rows.filter((row) => row.status === status).length;
  assert.equal(dashboard.overdue, count('vencido'));
  assert.equal(dashboard.due_soon, count('proximo'));
  assert.equal(dashboard.missing, count('sin_registro'));
  assert.deepEqual([dashboard.overdue, dashboard.due_soon, dashboard.missing], [3, 4, 2]);
  assert.equal(dashboard.uninsured_units, 2);
  assert.equal(dashboard.licenses_expired, 2);
  const byMonth = dashboard.spend_by_month.reduce((total, row) => total + row.total, 0);
  const byCategory = dashboard.spend_by_category.reduce((total, row) => total + row.total, 0);
  assert.equal(byMonth, dashboard.spend_total);
  assert.equal(byCategory, dashboard.spend_total);
});

test('any unit tells the story of the manual: a policy about to end', () => {
  const rows = ask('unit_procedure_status', 'unit_id=eq.another');
  const policy = rows.find((row) => row.type_name === 'Póliza de seguro');
  assert.equal(policy.status, 'proximo');
  assert.equal(policy.days_left, 12);
  assert.ok(ask('unit_procedures', 'unit_id=eq.another&deleted_at=is.null').length > rows.length);
});

test('the license belongs to whoever has the unit, and is never the real one', () => {
  const [license, ...others] = ask('driver_license_status', 'unit_ids=cs.{u-2}');
  assert.equal(others.length, 0);
  assert.equal(license.full_name, 'Conductor 2');
  assert.equal(license.status, 'vigente');
  assert.match(license.license_number, /^LIC00080/);
  assert.equal(ask('driver_license_status', 'unit_ids=cs.{u-9}').length, 0);
  const listed = ask('driver_license_status');
  assert.deepEqual(listed[0].unit_names, ['EJ-101']);
  assert.equal(listed.at(-1).unit_names, null);
});

test('the unit of the manual says the same in its page and in the lists', () => {
  const own = buildPaperwork({ units, drivers, companyId: 'c-1', now: NOW, story: 'u-3' });
  const read = (table, query = '') =>
    paperworkAnswer({ table, query: new URLSearchParams(query), paperwork: own });
  const listed = read('unit_procedure_status').filter((row) => row.unit_id === 'u-3');
  assert.deepEqual(read('unit_procedure_status', 'unit_id=eq.u-3'), listed);
  assert.equal(listed.find((row) => row.type_name === 'Póliza de seguro').days_left, 12);
  const late = read('driver_license_status').filter((row) => row.status !== 'vigente');
  assert.ok(late.every((row) => !row.unit_ids?.includes('u-3')));
});

test('an unknown filter is never ignored', () => {
  assert.throws(() => ask('unit_procedures', 'reference=ilike.*1*'), /Filtro sin ejemplo/);
});
