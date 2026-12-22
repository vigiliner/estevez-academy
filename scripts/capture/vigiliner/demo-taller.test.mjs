// Tests of the invented workshop. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { STORY_ORDER, buildWorkshop, isWorkshopQuestion, workshopAnswer } from './demo-taller.mjs';

const NOW = Date.UTC(2026, 11, 22, 18);
const units = Array.from({ length: 8 }, (_, i) => ({
  id: `u-${i}`,
  name: `EJ-${101 + i}`,
  plate: `P-${i}`,
  type: 'pickup',
}));
const workshop = buildWorkshop({ units, companyId: 'c-1', now: NOW });
const ask = (table, query = '') =>
  workshopAnswer({ table, query: new URLSearchParams(query), workshop });

test('every workshop table is answered here, and the others are not', () => {
  const none = new URLSearchParams();
  for (const table of ['work_orders', 'driver_reports', 'purchase_requests', 'part_stock']) {
    assert.ok(isWorkshopQuestion(table, none), table);
  }
  assert.ok(isWorkshopQuestion('rpc/taller_dashboard', none));
  assert.ok(!isWorkshopQuestion('units', none));
  assert.ok(!isWorkshopQuestion('profiles', new URLSearchParams('user_id=eq.someone')));
});

test('the dashboard counts what the lists show', () => {
  const { dashboard } = workshop;
  assert.equal(dashboard.reports_new, ask('driver_reports', 'status=eq.nuevo').length);
  const closed = 'status=not.in.(cerrada,rechazada,cancelada)';
  assert.equal(dashboard.orders_open, ask('work_orders', closed).length);
  assert.equal(dashboard.maintenance_overdue, 2);
  assert.equal(dashboard.maintenance_due_soon, 2);
  assert.ok(dashboard.parts_low > 0);
});

test('the story order is whole: unit, shop, tasks, parts, log and its people', () => {
  const [order] = ask('work_orders', `id=eq.${STORY_ORDER}`);
  assert.equal(order.units.name, 'EJ-101');
  assert.ok(order.suppliers.name && order.work_order_tasks.length && order.work_order_parts.length);
  assert.equal(order.work_order_events.at(-1).kind, 'comentario');
  const steps = order.work_order_events.filter((event) => event.kind === 'transicion');
  assert.equal(steps.at(-1).to_status, order.status);
  const authors = ask('profiles', `user_id=in.(${order.requested_by},${order.approved_by})`);
  assert.equal(authors.length, 2);
  assert.equal(ask('purchase_requests', `work_order_id=eq.${STORY_ORDER}`).length, 1);
});

test('nothing happens in the future, and the log goes forward', () => {
  for (const order of workshop.work_orders) {
    const times = order.work_order_events.map((event) => Date.parse(event.created_at));
    assert.ok(times.every((time) => time <= NOW));
    assert.deepEqual(
      times,
      times.toSorted((a, b) => a - b),
    );
    for (const key of ['approved_at', 'started_at', 'completed_at', 'closed_at']) {
      assert.ok(!order[key] || Date.parse(order[key]) <= NOW, `${order.folio} ${key}`);
    }
  }
});

test('the summary of an order agrees with its log, and newer orders have higher folios', () => {
  for (const order of workshop.work_orders) {
    const at = (status) =>
      order.work_order_events.find((event) => event.to_status === status)?.created_at ?? null;
    assert.equal(order.approved_at, at('aprobada'));
    assert.equal(order.started_at, at('en_proceso'));
    assert.equal(order.closed_at, at('cerrada'));
  }
  const byDate = workshop.work_orders.toSorted((a, b) => a.created_at.localeCompare(b.created_at));
  const folios = byDate.map((order) => order.folio);
  assert.deepEqual(folios, folios.toSorted());
});

test('any unit has a history, and an unknown filter is never ignored', () => {
  assert.equal(ask('work_orders', 'unit_id=eq.other').length, 2);
  assert.throws(() => ask('work_orders', 'folio=ilike.*1*'), /Filtro sin ejemplo/);
});
