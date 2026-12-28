// The fictitious paperwork of the screenshots. Policies, folios, issuers and notes are free text,
// and the licenses are personal data: like the workshop (./demo-taller.mjs), these tables are
// never asked to production. Their questions are answered here, with one coherent story.
//
// Only the units and who drives them are real records (masked like everywhere else), so a unit has
// the same driver in every screen. Their licenses are invented. The rules of each status are the
// ones of the views `unit_procedure_status` and `driver_license_status` of Vigiliner.
import { FAKE_PEOPLE } from '../fake-data.mjs';
import { fakeId, matches } from './demo-taller.mjs';

const DAY = 24 * 60 * 60_000;
const VEHICLES = [
  'camion',
  'car',
  'microcar',
  'minivan',
  'moto',
  'pick-up',
  'sport-car',
  'tractocamion',
  'van',
];
const HEAVY = ['camion', 'tractocamion'];

// The types every company starts with in Vigiliner: name, category, units, months, required.
const TYPES = [
  ['Póliza de seguro', 'seguro', VEHICLES, 12, true],
  ['Tarjeta de circulación', 'placas', VEHICLES, null, false],
  ['Tenencia / refrendo', 'tenencia', VEHICLES, 12, true],
  ['Verificación de emisiones', 'verificacion', VEHICLES, 6, true],
  ['Verificación físico-mecánica', 'permiso_federal', HEAVY, 12, false],
  ['Permiso SICT', 'permiso_federal', HEAVY, null, false],
];
const [POLICY, CARD, TAX, EMISSIONS, MECHANICAL, FEDERAL] = TYPES.keys();

// Who issues each type, how its reference looks and about how much it costs.
const PAPERS = {
  [POLICY]: ['Seguros del Valle', 'POL', 11_800],
  [CARD]: ['Secretaría de Movilidad', 'TC', 940],
  [TAX]: ['Secretaría de Finanzas', 'REF', 2_360],
  [EMISSIONS]: ['Verificentro Norte', 'HOL', 720],
  [MECHANICAL]: ['Unidad de Inspección Centro', 'FM', 1_850],
  [FEDERAL]: ['SICT', 'PF', 3_100],
};

/**
 * What needs attention, by unit: days left of a type, or null when it was never registered. Every
 * other paper is up to date. The first unit is the one of the manual: its policy is about to end.
 */
const ATTENTION = [
  { [POLICY]: 12 },
  { [EMISSIONS]: -9 },
  { [POLICY]: -3 },
  { [TAX]: null },
  { [EMISSIONS]: 21 },
  { [POLICY]: null, [EMISSIONS]: 6 },
  { [TAX]: 27 },
  { [TAX]: -34 },
];

// Days left of each driver's license. Null: no date. 'permanente': it never ends.
const LICENSES = [-18, -2, null, 4, 16, 28, 412, 655, 233, 840, 'permanente'];
const UP_TO_DATE = LICENSES.indexOf(412);

const day = (time) => new Date(time).toISOString().slice(0, 10);
const daysBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / DAY);

/** A date some months before or after, on the last day when that month is shorter. */
export function addMonths(date, months) {
  const [y, m, d] = date.split('-').map(Number);
  const last = new Date(Date.UTC(y, m + months, 0)).getUTCDate();
  return day(Date.UTC(y, m - 1 + months, Math.min(d, last)));
}

/** The rule of the view `unit_procedure_status`. */
export function procedureStatus(procedure, dueSoonDays, today) {
  if (!procedure) return 'sin_registro';
  if (!procedure.expires_at) return 'sin_vencimiento';
  const left = daysBetween(today, procedure.expires_at);
  if (left < 0) return 'vencido';
  return left <= dueSoonDays ? 'proximo' : 'vigente';
}

/** The rule of the view `driver_license_status`. */
function licenseStatus(expires, permanent, today) {
  if (permanent) return 'permanente';
  if (!expires) return 'sin_dato';
  const left = daysBetween(today, expires);
  if (left < 0) return 'vencida';
  return left <= 30 ? 'proxima' : 'vigente';
}

const applies = (type, unit) => type.unit_types.includes(unit.type);

/**
 * Every table of the module. `units` = the units on screen and `drivers` = who has them, both with
 * their real ids and names, which the masking changes. `story` = the unit of the manual, so its
 * page and the lists say the same; without it, the first one.
 */
export function buildPaperwork({ units, drivers, companyId, now, story }) {
  // "Today" in Mexico City, as Vigiliner counts it.
  const today = day(now - 6 * 60 * 60_000);
  const base = { company_id: companyId, deleted_at: null };
  const long = new Date(now - 400 * DAY).toISOString();
  const inStory = (unit) => Number(unit.id === story);
  const fleet = units
    .filter((unit) => VEHICLES.includes(unit.type))
    .sort((a, b) => inStory(b) - inStory(a));

  const procedure_types = TYPES.map(([name, category, unit_types, months, required], i) => ({
    ...base,
    id: fakeId('procedureType', i + 1),
    name,
    category,
    unit_types,
    validity_months: months,
    due_soon_days: 30,
    required,
    description: null,
    created_at: long,
    updated_at: long,
  }));

  const unit_procedures = [];
  const register = (unit, type, expires, done) => {
    const n = unit_procedures.length + 1;
    const [issuer, prefix, cost] = PAPERS[type];
    const id = fakeId('procedure', n);
    unit_procedures.push({
      ...base,
      id,
      unit_id: unit.id,
      type_id: procedure_types[type].id,
      units: { name: unit.name, plate: unit.plate },
      procedure_types: { name: TYPES[type][0], category: TYPES[type][1] },
      done_at: done,
      expires_at: expires,
      reference: `${prefix}-${String(20_400 + n * 37)}`,
      issuer,
      cost: cost + ((n * 53) % 9) * 10,
      notes: null,
      files: [`${companyId}/${id}/1.pdf`],
      created_by: null,
      created_at: `${done}T16:00:00Z`,
      updated_at: `${done}T16:00:00Z`,
    });
  };
  fleet.forEach((unit, i) => {
    procedure_types.forEach((type, t) => {
      if (!applies(type, unit)) return;
      const left = ATTENTION[i]?.[t];
      if (left === null) return;
      const months = type.validity_months;
      if (months === null) {
        register(unit, t, null, day(now - (90 + ((i * 47) % 260)) * DAY));
        return;
      }
      // Spread over its validity, always beyond the 30 days of notice.
      const room = months * 30 - 45;
      const days = left ?? 40 + ((i * 61 + t * 29) % room);
      const expires = day(Date.parse(today) + days * DAY);
      register(unit, t, expires, addMonths(expires, -months));
      // The unit of the manual keeps the paper before this one.
      if (i === 0 && t !== TAX) {
        const before = addMonths(expires, -months);
        register(unit, t, before, addMonths(before, -months));
      }
    });
  });
  unit_procedures.sort((a, b) => b.done_at.localeCompare(a.done_at));

  const unit_procedure_status = fleet.flatMap((unit) =>
    procedure_types
      .filter((type) => applies(type, unit))
      .map((type) => {
        // Sorted by date: the first one is the latest.
        const last = unit_procedures.find((p) => p.unit_id === unit.id && p.type_id === type.id);
        return {
          unit_id: unit.id,
          unit_name: unit.name,
          unit_plate: unit.plate,
          unit_type: unit.type,
          company_id: companyId,
          type_id: type.id,
          type_name: type.name,
          category: type.category,
          required: type.required,
          due_soon_days: type.due_soon_days,
          procedure_id: last?.id ?? null,
          done_at: last?.done_at ?? null,
          expires_at: last?.expires_at ?? null,
          reference: last?.reference ?? null,
          status: procedureStatus(last, type.due_soon_days, today),
          days_left: last?.expires_at ? daysBetween(today, last.expires_at) : null,
        };
      })
      .filter((row) => row.procedure_id || row.required),
  );

  const license = (left, i, { full_name, unit_ids, unit_names }) => {
    const permanent = left === 'permanente';
    const dated = typeof left === 'number';
    const expires = dated ? day(Date.parse(today) + left * DAY) : null;
    return {
      driver_id: fakeId('driver', i + 1),
      full_name,
      company_id: companyId,
      kind: 'interno',
      odoo_managed: true,
      license_number: dated || permanent ? `LIC00080${String(i).padStart(2, '0')}` : null,
      license_expires_at: expires,
      license_permanent: permanent,
      unit_ids,
      unit_names,
      status: licenseStatus(expires, permanent, today),
      days_left: dated ? left : null,
    };
  };
  const shown = new Set(units.map((unit) => unit.id));
  const hasStory = (driver) => !!driver.unit_ids?.includes(story);
  const known = drivers.filter(
    (driver) => driver.unit_ids?.some((id) => shown.has(id)) && !hasStory(driver),
  );
  // Whoever drives the unit of the manual has the license up to date, as its page says.
  const storyDriver = drivers.find(hasStory);
  if (storyDriver && known.length >= UP_TO_DATE) known.splice(UP_TO_DATE, 0, storyDriver);
  const driver_license_status = LICENSES.map((left, i) => {
    // Without a real driver left, an invented one with no unit.
    const nobody = { full_name: FAKE_PEOPLE[i], unit_ids: null, unit_names: null };
    return license(left, i, known[i] ?? nobody);
  });
  /** The license of whoever has a unit, always up to date. */
  const licenseOf = (unitId) =>
    drivers
      .filter((driver) => driver.unit_ids?.includes(unitId))
      .slice(0, 1)
      .map((driver) => license(LICENSES[UP_TO_DATE], UP_TO_DATE, driver));

  const tables = { procedure_types, unit_procedures, unit_procedure_status, driver_license_status };
  procedure_types.sort((a, b) => a.name.localeCompare(b.name, 'es'));
  return { ...tables, licenseOf, dashboard: dashboardOf(tables, today) };
}

/** What the function `tramites_dashboard` would count on these same rows. */
function dashboardOf(tables, today) {
  const { unit_procedures, unit_procedure_status: rows, driver_license_status } = tables;
  const count = (list, status) => list.filter((row) => row.status === status).length;
  const months = Array.from({ length: 12 }, (_, i) =>
    addMonths(`${today.slice(0, 7)}-01`, i - 11).slice(0, 7),
  );
  const spent = unit_procedures.filter((p) => p.done_at.slice(0, 7) >= months[0]);
  const sum = (list) => list.reduce((total, p) => total + p.cost, 0);
  const required = rows.filter((row) => row.required);
  const upToDate = required.filter((row) => !['vencido', 'sin_registro'].includes(row.status));
  const uninsured = rows.filter(
    (row) => row.category === 'seguro' && ['vencido', 'sin_registro'].includes(row.status),
  );
  const categories = ['verificacion', 'seguro', 'tenencia', 'placas', 'permiso_federal', 'otro'];
  const inCategory = (category) => rows.filter((row) => row.category === category);
  return {
    overdue: count(rows, 'vencido'),
    due_soon: count(rows, 'proximo'),
    missing: count(rows, 'sin_registro'),
    uninsured_units: new Set(uninsured.map((row) => row.unit_id)).size,
    licenses_expired: count(driver_license_status, 'vencida'),
    licenses_due_soon: count(driver_license_status, 'proxima'),
    licenses_missing: count(driver_license_status, 'sin_dato'),
    by_category: categories
      .map((category) => ({
        category,
        overdue: count(inCategory(category), 'vencido'),
        due_soon: count(inCategory(category), 'proximo'),
        missing: count(inCategory(category), 'sin_registro'),
      }))
      .filter((row) => row.overdue + row.due_soon + row.missing > 0),
    compliance: required.length ? Math.round((100 * upToDate.length) / required.length) : null,
    spend_by_month: months.map((month) => ({
      month,
      total: sum(spent.filter((p) => p.done_at.startsWith(month))),
    })),
    spend_by_category: categories
      .map((category) => ({
        category,
        total: sum(spent.filter((p) => p.procedure_types.category === category)),
      }))
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total),
    spend_total: sum(spent),
  };
}

const TABLES = new Set([
  'procedure_types',
  'unit_procedures',
  'unit_procedure_status',
  'driver_license_status',
]);
const NOT_COLUMNS = new Set(['select', 'order', 'limit', 'offset']);

/** Does this layer answer the question? */
export const isPaperworkQuestion = (table) =>
  TABLES.has(table) || table === 'rpc/tramites_dashboard';

/** The rows PostgREST would give for this question, from the invented paperwork. */
export function paperworkAnswer({ table, query, paperwork }) {
  if (table === 'rpc/tramites_dashboard') return paperwork.dashboard;
  const rows = paperwork[table];
  // The page of a unit: any unit a capture opens tells the story of the manual.
  const storyUnit = paperwork.unit_procedure_status[0].unit_id;
  if (query.has('unit_id')) return rows.filter((row) => row.unit_id === storyUnit);
  if (query.has('unit_ids')) return paperwork.licenseOf(query.get('unit_ids').slice(4, -1));
  const filters = [...query].filter(([column]) => !NOT_COLUMNS.has(column));
  return rows.filter((row) => filters.every(([column, rule]) => matches(row, column, rule)));
}
