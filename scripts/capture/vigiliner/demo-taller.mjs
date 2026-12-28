// The fictitious workshop of the screenshots. Almost everything in Taller Mecánico is free text
// (what failed, notes, parts, reasons), and free text cannot be masked word by word with certainty.
// So these tables are never asked to production: their questions are answered here, inside the
// capture browser, with one invented and coherent story for every screen.
//
// Only the units are real records (they are masked like everywhere else), because the screens join
// them by id. The masking list still reads the real tables: it is recognized by its Range header.
import { FAKE_PEOPLE } from '../fake-data.mjs';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const KINDS = { report: 1, order: 2, request: 3, supplier: 4, service: 5, part: 6, plan: 7 };
const MORE_KINDS = { schedule: 8, person: 9, line: 10, task: 11, event: 12, movement: 13 };
const PAPER_KINDS = { procedureType: 14, procedure: 15, driver: 16 };

/** Ids with a valid shape that no real record has. */
export function fakeId(kind, n) {
  const number = { ...KINDS, ...MORE_KINDS, ...PAPER_KINDS }[kind];
  return `00000000-0000-4000-8000-${String(number).padStart(4, '0')}${String(n).padStart(8, '0')}`;
}

/** The order the manual opens: brakes, in process, with tasks, parts and a purchase request. */
export const STORY_ORDER = fakeId('order', 1);

const PEOPLE = { admin: FAKE_PEOPLE[8], monitor: FAKE_PEOPLE[12], workshop: FAKE_PEOPLE[23] };
const PERSON_ID = {
  admin: fakeId('person', 1),
  monitor: fakeId('person', 2),
  workshop: fakeId('person', 3),
};
const peopleRows = Object.entries(PERSON_ID).map(([key, id]) => ({
  id,
  user_id: id,
  full_name: PEOPLE[key],
}));

// [name, kind, contact, phone]
const SUPPLIERS = [
  ['Frenos y Suspensiones del Centro', 'taller_externo'],
  ['Llantas La Rueda', 'servicios'],
  ['Refaccionaria El Pistón', 'refaccionaria'],
  ['Taller propio, patio norte', 'taller_interno'],
];
const SERVICES = [
  ['Afinación mayor', 'motor', 4],
  ['Alineación y balanceo', 'llantas', 1.5],
  ['Cambio de aceite y filtros', 'motor', 1],
  ['Cambio de balatas', 'frenos', 2],
  ['Rectificado de discos', 'frenos', 1.5],
  ['Revisión de luces', 'electrico', 0.5],
];
// [name, sku, unit, on hand, minimum, cost]
const PARTS = [
  ['Aceite 15W-40', 'ACE-1540', 'litro', 46, 20, 118],
  ['Balatas delanteras', 'BAL-DEL', 'juego', 1, 4, 890],
  ['Banda de accesorios', 'BAN-ACC', 'pza', 6, 2, 345],
  ['Filtro de aceite', 'FIL-ACE', 'pza', 14, 6, 165],
  ['Foco H4', 'FOC-H4', 'pza', 3, 8, 96],
  ['Líquido de frenos', 'LIQ-FRE', 'litro', 9, 4, 142],
];
// Hours ago, unit, category, status, source, description.
const REPORTS = [
  [1, 1, 'electrico', 'nuevo', 'publico', 'No prende la luz baja del lado derecho.'],
  [3, 2, 'llantas', 'nuevo', 'publico', 'La llanta trasera izquierda pierde aire cada día.'],
  [7, 3, 'motor', 'en_revision', 'interno', 'Se enciende el testigo de temperatura en subidas.'],
  [27, 0, 'frenos', 'convertido', 'publico', 'Rechina al frenar y el pedal se va hasta abajo.'],
  [52, 4, 'carroceria', 'descartado', 'interno', 'Rayón en la puerta, ya registrado antes.'],
];
// Days ago, unit, type, priority, status, origin, work, supplier.
const ORDERS = [
  [
    1,
    0,
    'correctivo',
    'urgente',
    'en_espera_refacciones',
    'reporte',
    'Rechina al frenar y el pedal se va hasta abajo.',
    0,
  ],
  [
    0.2,
    5,
    'preventivo',
    'media',
    'pendiente_aprobacion',
    'preventivo',
    'Servicio de 10,000 km',
    null,
  ],
  [
    0.4,
    6,
    'correctivo',
    'alta',
    'pendiente_aprobacion',
    'manual',
    'Fuga de anticongelante en la manguera superior.',
    null,
  ],
  [2, 7, 'correctivo', 'media', 'programada', 'manual', 'Cambio de amortiguadores traseros.', 0],
  [3, 2, 'correctivo', 'baja', 'aprobada', 'manual', 'Cambio de plumas limpiadoras.', null],
  [
    4,
    4,
    'correctivo',
    'alta',
    'en_proceso',
    'manual',
    'No enciende por la mañana: revisar marcha y batería.',
    3,
  ],
  [6, 3, 'preventivo', 'media', 'terminada', 'preventivo', 'Servicio de 10,000 km', 3],
  [15, 1, 'correctivo', 'media', 'cerrada', 'reporte', 'Vibra el volante a más de 80 km/h.', 1],
  [33, 0, 'preventivo', 'media', 'cerrada', 'preventivo', 'Servicio de 10,000 km', 3],
];
// Days ago, order, status, notes, supplier, purchase order, lines [description, quantity, cost].
const REQUESTS = [
  [
    0.3,
    0,
    'pendiente_aprobacion',
    'Urge: la unidad está detenida.',
    2,
    null,
    [
      ['Balatas delanteras', 1, 890],
      ['Rectificado de discos', 2, 350],
    ],
  ],
  [
    1.5,
    5,
    'enviada_compras',
    'Batería de 12 V, la actual ya no retiene carga.',
    2,
    'OC-1204',
    [['Batería 12 V', 1, 2450]],
  ],
  [
    2,
    3,
    'aprobada',
    'Amortiguadores para el servicio programado.',
    2,
    null,
    [['Amortiguador trasero', 2, 1180]],
  ],
  [16, 7, 'recibida', 'Plomos de balanceo.', 1, 'OC-1178', [['Plomos de balanceo', 8, 25]]],
];
// Name, km, days, automatic.
const PLANS = [
  ['Servicio de 10,000 km', 10_000, 180, true],
  ['Revisión de frenos', 20_000, null, false],
];
// Unit, plan, days since the last service, km since then.
const SCHEDULES = [
  [5, 0, 190, 9_100],
  [2, 1, 240, 20_350],
  [6, 0, 171, 8_200],
  [7, 0, 96, 9_240],
  [1, 0, 48, 3_100],
];

const APPROVED = new Set([
  'aprobada',
  'programada',
  'en_proceso',
  'en_espera_refacciones',
  'terminada',
  'cerrada',
]);
const STARTED = new Set(['en_proceso', 'en_espera_refacciones', 'terminada', 'cerrada']);
const FINISHED = new Set(['terminada', 'cerrada']);

const iso = (time) => new Date(time).toISOString();
const day = (time) => iso(time).slice(0, 10);
const folio = (prefix, now, n) =>
  `${prefix}-${new Date(now).getFullYear()}-${String(n).padStart(4, '0')}`;

/** Every table of the workshop. `units` = the units on screen, with their real ids. */
export function buildWorkshop({ units, companyId, now }) {
  const unit = (n) => units[n % units.length];
  const base = { company_id: companyId };
  const named = (time) => ({
    ...base,
    created_at: iso(time),
    updated_at: iso(time),
    deleted_at: null,
  });
  const long = now - 200 * DAY;

  const suppliers = SUPPLIERS.map(([name, kind], i) => ({
    ...named(long),
    id: fakeId('supplier', i + 1),
    name,
    kind,
    contact_name: FAKE_PEOPLE[30 + i],
    phone: '55 0000 0000',
    email: null,
    rfc: null,
    address: null,
    notes: null,
    external_ref: null,
  }));
  const service_catalog = SERVICES.map(([name, category, estimated_hours], i) => ({
    ...named(long),
    id: fakeId('service', i + 1),
    name,
    category,
    estimated_hours,
    description: null,
  }));
  const part_stock = PARTS.map(([name, sku, measure, on_hand, min_stock, unit_cost], i) => ({
    ...base,
    part_id: fakeId('part', i + 1),
    name,
    sku,
    unit: measure,
    on_hand,
    min_stock,
    unit_cost,
    low: on_hand < min_stock,
  }));

  const work_orders = ORDERS.map((row, i) => {
    const [days, at, type, priority, status, origin, description, supplier] = row;
    const created = now - days * DAY;
    // The dates of the summary are the ones of the log.
    const when = (step) => {
      const at = pathTo(status).indexOf(step);
      return at < 0 ? null : stepTime(created, at, now);
    };
    const cost = [1, 2, 7].includes(i) ? null : 2_300 + i * 420;
    const newer = ORDERS.filter(([other]) => other < days).length;
    return {
      ...base,
      id: fakeId('order', i + 1),
      folio: folio('OT', now, 48 - newer),
      unit_id: unit(at).id,
      units: { name: unit(at).name, plate: unit(at).plate },
      type,
      priority,
      status,
      origin,
      origin_id: null,
      description,
      diagnosis: STARTED.has(status) && !i ? 'Balatas gastadas y discos marcados.' : null,
      estimated_cost: cost,
      supplier_id: supplier === null ? null : suppliers[supplier].id,
      suppliers: supplier === null ? null : { name: suppliers[supplier].name },
      out_of_service: STARTED.has(status),
      unit_marked_in_shop: ['en_proceso', 'en_espera_refacciones', 'terminada'].includes(status),
      previous_unit_condition: null,
      odometer_in: 48_236 + i * 3_120,
      odometer_out: FINISHED.has(status) ? 48_240 + i * 3_120 : null,
      status_reason: null,
      requested_by: i ? PERSON_ID.admin : PERSON_ID.monitor,
      created_at: iso(created),
      updated_at: iso(created + 5 * HOUR),
      approved_by: APPROVED.has(status) ? PERSON_ID.admin : null,
      approved_at: when('aprobada'),
      scheduled_at: supplier === null ? null : stepTime(created, 3, now + 2 * DAY),
      started_at: when('en_proceso'),
      completed_at: when('terminada'),
      closed_at: when('cerrada'),
      work_order_tasks: tasksOf(i, status, created),
      work_order_parts: partsOf(i, status, created),
      work_order_events: eventsOf(i, status, created, now),
    };
  });

  const driver_reports = REPORTS.map(([hours, at, category, status, source, description], i) => ({
    ...base,
    id: fakeId('report', i + 1),
    folio: folio('RP', now, 63 - i),
    unit_id: unit(at).id,
    driver_id: null,
    driver_name: FAKE_PEOPLE[i],
    contact_phone: null,
    category,
    status,
    source,
    description,
    odometer_km: 48_236 + i * 2_410,
    photos: [],
    review_notes: status === 'descartado' ? 'Daño ya registrado.' : null,
    reviewed_at: status === 'nuevo' ? null : iso(now - (hours - 0.5) * HOUR),
    reviewed_by: status === 'nuevo' ? null : PERSON_ID.monitor,
    work_order_id: status === 'convertido' ? STORY_ORDER : null,
    created_by: null,
    ip_hash: null,
    created_at: iso(now - hours * HOUR),
    updated_at: iso(now - hours * HOUR),
  }));

  const purchase_requests = REQUESTS.map((row, i) => {
    const [days, order, status, notes, supplier, external_ref, lines] = row;
    const created = now - days * DAY;
    const { folio: orderFolio, status: orderStatus, unit_id, units: named_ } = work_orders[order];
    const id = fakeId('request', i + 1);
    return {
      ...base,
      id,
      folio: folio('RQ', now, 21 - i),
      work_order_id: work_orders[order].id,
      work_orders: { folio: orderFolio, status: orderStatus, unit_id, units: named_ },
      status,
      notes,
      supplier_id: suppliers[supplier].id,
      suppliers: { name: suppliers[supplier].name },
      external_ref,
      external_status: null,
      needed_by: day(now + 2 * DAY),
      status_reason: null,
      requested_by: PERSON_ID.admin,
      approved_by: null,
      approved_at: null,
      sent_at: null,
      received_at: null,
      created_at: iso(created),
      updated_at: iso(created),
      purchase_request_lines: lines.map(([description, quantity, estimated_unit_cost], n) => ({
        id: fakeId('line', i * 10 + n + 1),
        purchase_request_id: id,
        description,
        quantity,
        estimated_unit_cost,
        unit: 'pza',
        created_at: iso(created),
      })),
    };
  });

  const unitType = unit(5).type;
  const maintenance_plans = PLANS.map(([name, interval_km, interval_days, automatic], i) => ({
    ...named(long),
    id: fakeId('plan', i + 1),
    name,
    unit_type: unitType,
    interval_km,
    interval_days,
    auto_create_order: automatic,
    description: null,
    maintenance_plan_services: [{ service_id: service_catalog[i ? 3 : 2].id }],
  }));
  const unit_maintenance_due = SCHEDULES.map(([at, plan, days, driven], i) =>
    dueRow({
      i,
      unit: unit(at),
      plan: maintenance_plans[plan],
      days,
      driven,
      now,
      base,
      work_orders,
    }),
  );

  const tables = {
    suppliers,
    service_catalog,
    part_stock,
    part_movements: [],
    work_orders,
    driver_reports,
    purchase_requests,
    maintenance_plans,
    unit_maintenance_due,
  };
  return { ...tables, dashboard: dashboardOf(tables, now) };
}

function tasksOf(order, status, created) {
  if (!STARTED.has(status)) return [];
  const rows = order
    ? [['Mano de obra del servicio', 2, 650 + order * 45]]
    : [
        ['Cambio de balatas', 2, 700],
        ['Rectificado de discos', 1.5, 540],
      ];
  return rows.map(([description, hours, labor_cost], n) => ({
    id: fakeId('task', order * 10 + n + 1),
    work_order_id: fakeId('order', order + 1),
    service_id: null,
    technician: null,
    description,
    hours,
    labor_cost,
    created_at: iso(created + 4 * HOUR),
  }));
}

function partsOf(order, status, created) {
  if (!STARTED.has(status)) return [];
  const rows = order
    ? [['Aceite 15W-40', 6, 118]]
    : [
        ['Balatas delanteras', 1, 890],
        ['Líquido de frenos', 1, 142],
      ];
  return rows.map(([description, quantity, unit_cost], n) => ({
    id: fakeId('part', 100 + order * 10 + n),
    work_order_id: fakeId('order', order + 1),
    part_id: null,
    description,
    quantity,
    unit_cost,
    created_at: iso(created + 4 * HOUR),
  }));
}

/** When the step number `n` of an order happened: never in the future. */
const stepTime = (created, n, now) => iso(Math.min(created + n * 1.4 * HOUR, now - 5 * MINUTE));

/** The path a status has behind it, as the database writes it in the log. */
const PATH = ['pendiente_aprobacion', 'aprobada', 'programada', 'en_proceso'];
function pathTo(status) {
  if (PATH.includes(status)) return PATH.slice(0, PATH.indexOf(status) + 1);
  if (status === 'cerrada') return [...PATH, 'terminada', 'cerrada'];
  return [...PATH, status];
}

function eventsOf(order, status, created, now) {
  const path = pathTo(status);
  const event = (n, more) => ({
    id: fakeId('event', order * 20 + n + 1),
    work_order_id: fakeId('order', order + 1),
    from_status: null,
    to_status: null,
    note: null,
    created_by: PERSON_ID.admin,
    created_at: stepTime(created, n, now),
    ...more,
  });
  const events = path.map((to, n) =>
    n
      ? event(n, { kind: 'transicion', from_status: path[n - 1], to_status: to })
      : event(0, { kind: 'creada', to_status: to, created_by: PERSON_ID.monitor }),
  );
  if (order) return events;
  const note = 'Falta un juego de balatas. Ya se pidió a compras.';
  return [
    ...events,
    event(path.length, { kind: 'comentario', note, created_by: PERSON_ID.workshop }),
  ];
}

function dueRow({ i, unit, plan, days, driven, now, base, work_orders }) {
  const lastKm = 30_000 + i * 4_000;
  const last = now - days * DAY;
  const next = plan.interval_days === null ? null : last + plan.interval_days * DAY;
  const kmLeft = plan.interval_km - driven;
  const daysLeft = next === null ? Infinity : (next - now) / DAY;
  let status = 'al_dia';
  if (kmLeft <= 1_000 || daysLeft <= 15) status = 'proximo';
  if (kmLeft <= 0 || daysLeft <= 0) status = 'vencido';
  const order = i ? null : work_orders[1];
  return {
    ...base,
    schedule_id: fakeId('schedule', i + 1),
    unit_id: unit.id,
    unit_name: unit.name,
    unit_plate: unit.plate,
    plan_id: plan.id,
    plan_name: plan.name,
    interval_km: plan.interval_km,
    interval_days: plan.interval_days,
    auto_create_order: plan.auto_create_order,
    last_done_at: day(last),
    last_done_km: lastKm,
    next_due_at: next === null ? null : day(next),
    next_due_km: lastKm + plan.interval_km,
    current_km: lastKm + driven,
    status,
    current_order_id: order?.id ?? null,
    current_order_folio: order?.folio ?? null,
    current_order_status: order?.status ?? null,
  };
}

/** The dashboard counts the same story the lists tell. */
function dashboardOf(tables, now) {
  const { driver_reports, work_orders, unit_maintenance_due, purchase_requests, part_stock } =
    tables;
  const count = (rows, status) => rows.filter((row) => row.status === status).length;
  const FINAL = new Set(['cerrada', 'rechazada', 'cancelada']);
  const month = (back) => {
    const date = new Date(now);
    return iso(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - back, 1)).slice(0, 7);
  };
  const costs = [
    [8_400, 3_100],
    [6_900, 4_200],
    [9_750, 3_800],
    [5_300, 5_600],
    [4_100, 6_200],
    [3_650, 6_900],
  ];
  return {
    reports_new: count(driver_reports, 'nuevo'),
    orders_pending_approval: count(work_orders, 'pendiente_aprobacion'),
    orders_open: work_orders.filter((order) => !FINAL.has(order.status)).length,
    units_in_shop: work_orders.filter((order) => order.unit_marked_in_shop).length,
    maintenance_overdue: count(unit_maintenance_due, 'vencido'),
    maintenance_due_soon: count(unit_maintenance_due, 'proximo'),
    requests_pending_approval: count(purchase_requests, 'pendiente_aprobacion'),
    parts_low: part_stock.filter((part) => part.low).length,
    cost_by_month: costs.map(([correctivo, preventivo], i) => ({
      month: month(costs.length - 1 - i),
      correctivo,
      preventivo,
    })),
    top_units: work_orders.slice(3, 8).map((order, i) => ({
      unit_id: order.unit_id,
      name: order.units.name,
      plate: order.units.plate,
      cost: 14_200 - i * 2_350,
    })),
    mttr_days: 2.4,
    preventive_compliance: 60,
    reports_by_category: [
      { category: 'frenos', count: 9 },
      { category: 'llantas', count: 7 },
      { category: 'electrico', count: 5 },
      { category: 'motor', count: 4 },
      { category: 'carroceria', count: 2 },
    ],
  };
}

/** Tables answered here and never asked to production. */
const TABLES = new Set([
  'suppliers',
  'service_catalog',
  'part_stock',
  'part_movements',
  'work_orders',
  'driver_reports',
  'purchase_requests',
  'maintenance_plans',
  'unit_maintenance_due',
]);
const NOT_COLUMNS = new Set(['select', 'order', 'limit', 'offset']);

/** Does this layer answer the question? Names of the invented people are asked in `profiles`. */
export function isWorkshopQuestion(table, query) {
  if (TABLES.has(table) || table === 'rpc/taller_dashboard') return true;
  return table === 'profiles' && !!query.get('user_id')?.includes(PERSON_ID.admin.slice(0, 28));
}

/** One PostgREST filter over one row. */
export function matches(row, column, filter) {
  const [operator, ...rest] = filter.split('.');
  const value = rest.join('.');
  if (operator === 'eq') return String(row[column]) === value;
  if (operator === 'is' && value === 'null') return (row[column] ?? null) === null;
  if (operator === 'in') return value.slice(1, -1).split(',').includes(String(row[column]));
  if (operator === 'not' && value.startsWith('in.')) {
    return !matches(row, column, value);
  }
  // A filter nobody checked must not pass in silence: the picture would show the wrong rows.
  throw new Error(`Filtro sin ejemplo en los datos ficticios: ${column} ${operator}`);
}

/** The rows PostgREST would give for this question, from the invented workshop. */
export function workshopAnswer({ table, query, workshop }) {
  if (table === 'rpc/taller_dashboard') return workshop.dashboard;
  const filters = [...query].filter(([column]) => !NOT_COLUMNS.has(column));
  const rows = table === 'profiles' ? peopleRows : workshop[table];
  const found = rows.filter((row) => filters.every(([column, rule]) => matches(row, column, rule)));
  // The history of the unit a capture opens: any unit, with the closed orders of the story.
  if (table === 'work_orders' && !found.length && query.get('unit_id')) {
    return rows.filter((row) => row.status === 'cerrada');
  }
  return found;
}
