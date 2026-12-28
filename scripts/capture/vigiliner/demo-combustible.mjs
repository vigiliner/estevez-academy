// The fictitious fuel of the screenshots. How much a client spends, which cards it has and which
// loads look wrong is nobody else's business: like the workshop and the paperwork, these tables are
// never asked to production. Their questions are answered here, with one coherent story.
//
// Only the units and who drives them are real records (masked like everywhere else). Every figure
// comes from the same invented loads, with the rules of the database functions of Vigiliner
// (`get_unit_km`, `get_fuel_performance`, `get_fuel_load_alerts`, `get_fuel_card_controls`), so the
// dashboard and the lists always say the same.
import { FAKE_PEOPLE } from '../fake-data.mjs';
import { fakeId, matches } from './demo-taller.mjs';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
/** Mexico City, as Vigiliner counts the days. */
const MX = 6 * 60 * MINUTE;
const HISTORY_DAYS = 75;

// Invented standards: [key, label, how the model is written, minimum, maximum, tank in liters].
const MODELS = [
  ['GOL', 'Volkswagen Gol', /GOL/, 11, 15, 55],
  ['HILUX', 'Toyota Hilux', /HILUX/, 8, 11, 80],
  ['KWID', 'Renault Kwid', /KWID/, 14, 18, 38],
  ['MARCH', 'Nissan March', /MARCH/, 12, 16, 41],
  ['MATIZ', 'Chevrolet Matiz', /MATIZ/, 13, 17, 35],
  ['NP300', 'Nissan NP300', /NP300/, 8, 11, 80],
  ['RAM4000', 'RAM 4000', /(?:^RAM)|RAM4000/, 4, 6, 195],
];
const ALIASES = [
  ['DOBLE CABINA', 'NP300'],
  ['GOL', 'GOL'],
  ['HILUX', 'HILUX'],
  ['KWID', 'KWID'],
  ['MARCH', 'MARCH'],
  ['MATIZ', 'MATIZ'],
  ['NP-300', 'NP300'],
  ['RAM 4000', 'RAM4000'],
];
const PROJECTS = [
  ['P-01', 'Reparto Centro', 9_000],
  ['P-02', 'Mantenimiento Norte', 6_500],
  ['P-03', 'Obra Bajío', null],
];
const STATIONS = ['Gasolinera Del Valle', 'Servicio La Glorieta', 'Estación Los Pinos'];
const PRICE = { magna: 23.9, diesel: 26.4 };
/** The price goes up a little every month, as at any station. */
const priceAt = (product, ago) => round(PRICE[product] - 0.35 * Math.floor(ago / 30));
const MIN_MINUTES = 240;

const round = (n, digits = 2) => Number(n.toFixed(digits));
const sum = (list, value) => list.reduce((total, item) => total + value(item), 0);
/** Figures as the database writes them in its messages: 1,234.5 */
const fmt = (n) => Number(n).toLocaleString('en-US', { maximumFractionDigits: 2 });
const mxDay = (time) => new Date(time - MX).toISOString().slice(0, 10);
const mxHour = (time) => new Date(time - MX).toISOString().slice(11, 16);
const mxShortDay = (time) => mxDay(time).slice(5).split('-').reverse().join('/');
const iso = (time) => new Date(time).toISOString();
/** Midnight of a day in Mexico City. */
const midnight = (day) => Date.parse(`${day}T00:00:00Z`) + MX;

const standardOf = (unit) => {
  const written = `${unit.brand ?? ''} ${unit.model ?? ''}`
    .toUpperCase()
    .replaceAll(/[^A-Z0-9]/g, '');
  return MODELS.find(([, , pattern]) => pattern.test(written));
};

/** A company also registers tools and machines as units. Those do not go to the fuel station. */
const VEHICLE_BRANDS = new Set(
  (
    'nissan toyota chevrolet gmc ram dodge chrysler jeep volkswagen renault volvo ford ' +
    'freightliner kenworth international isuzu hino mitsubishi mercedes kia hyundai jac sitrack ' +
    'peugeot fiat honda mazda suzuki seat'
  ).split(' '),
);
const hasVehicleBrand = ({ brand }) =>
  (brand ?? '')
    .toLowerCase()
    .split(/\W+/)
    .some((word) => VEHICLE_BRANDS.has(word));
const isVehicle = (unit) => !!standardOf(unit) || hasVehicleBrand(unit);

/**
 * The fleet of the pictures has models of its own: most get a standard from what they are, and one
 * in three stays without it, as in any company that has just started.
 */
function standardsFor(units) {
  const others = new Map();
  for (const unit of units) {
    if (standardOf(unit) || !unit.model) continue;
    const key = unit.model.toUpperCase().replaceAll(/[^A-Z0-9]/g, '');
    if (others.has(key)) continue;
    const heavy = /cam|tract|torton|pesad/i.test(`${unit.type} ${unit.model}`);
    const [min, max, tank] = heavy ? [3, 5, 300] : [9, 13, 60];
    const label = [unit.brand, unit.model].filter(Boolean).join(' ');
    others.set(key, others.size % 3 === 2 ? null : [key, label, null, min, max, tank]);
  }
  return others;
}

/**
 * What each unit does, by its place in the list. The first one is the unit of the manual: in the
 * last month it is always loaded twice, a few minutes and three kilometers apart.
 */
function habitsOf(i) {
  let yieldFactor = 1.05 + ((i * 7) % 10) * 0.025;
  if (i % 11 === 4) yieldFactor = 0.68;
  else if (i % 9 === 7) yieldFactor = 0.88;
  return {
    yieldFactor,
    every: 3 + (i % 3),
    noOdometer: i % 17 === 9,
    typo: i === 12,
    overTank: i === 4,
    wrongFuel: i === 18,
    gps: i % 8 !== 6 && i % 17 !== 9 && i !== 12,
    gpsFactor: i === 3 ? 0.6 : 0.97,
  };
}

/** What is odd in the load of today: more liters than the tank holds, or another fuel. */
const oddToday = (habits, tank) => ({
  extra: habits.overTank ? tank * 1.15 : 0,
  product: habits.wrongFuel ? 'diesel' : 'magna',
});
const AS_USUAL = { extra: 0, product: 'magna' };

/** The loads of one unit, from the oldest to the latest. */
function loadsOfUnit({ unit, i, card, driver, now, id }) {
  const [, , , min, , tank] = unit.standard ?? [null, null, null, 9, 12, 60];
  const habits = habitsOf(i);
  // Only a vehicle of a known model is an example of low yield: those are the ones on the lists.
  const yieldFactor = MODELS.includes(unit.standard) ? habits.yieldFactor : 1.1;
  const loads = [];
  let odometer = 42_000 + i * 3_170;
  const shown = (km) => (habits.noOdometer ? 0 : km);
  const add = (time, ago, liters, km, product = 'magna') => {
    const start = odometer;
    odometer += km;
    loads.push({
      id: id(),
      card,
      unit,
      time,
      product,
      fuel_kind: product === 'diesel' ? 'diesel' : 'gasolina',
      liters: round(liters),
      price: priceAt(product, ago),
      amount: round(liters * priceAt(product, ago)),
      odometer_start: shown(start),
      odometer_end: shown(odometer),
      station: STATIONS[(i + loads.length) % STATIONS.length],
      driver,
    });
  };
  for (let ago = HISTORY_DAYS; ago >= 0; ago--) {
    // Each unit starts on its own day, but the ones with something odd load today.
    const offset = habits.typo || habits.overTank || habits.wrongFuel ? 0 : Math.floor(i / 3);
    if ((ago + offset) % habits.every) continue;
    const time = timeOf(now, ago, i);
    const { extra, product } = ago === 0 ? oddToday(habits, tank) : AS_USUAL;
    const liters = extra || tank * (0.55 + ((i * 3 + ago * 7) % 10) * 0.03);
    const km = Math.round(liters * min * (i === 0 ? 1.1 : yieldFactor));
    add(time, ago, liters, km, product);
    if (i === 0 && ago <= 30) add(time + 38 * MINUTE, ago, liters * 0.82, 3);
  }
  // The unit with the typo always loads today.
  if (habits.typo) loads.at(-1).odometer_end = loads.at(-1).odometer_start - 900;
  return loads;
}

/** The hour of a load. The ones of today have already happened. */
function timeOf(now, ago, i) {
  const start = midnight(mxDay(now - ago * DAY)) + 6 * 60 * MINUTE + 5 * MINUTE;
  if (ago > 0) return start + ((i * 97 + ago * 53) % 780) * MINUTE;
  const open = Math.max(45, Math.floor((now - start) / MINUTE) - 45);
  return start + ((i * 37) % open) * MINUTE;
}

/** Kilometers between two loads that look like the same one, or null when they do not. */
function repeatedAfter(before, load) {
  if (!before || mxDay(before.time) !== mxDay(load.time)) return null;
  if (before.odometer_end <= 0 || load.odometer_end <= 0) return null;
  const advance = load.odometer_end - before.odometer_end;
  return advance >= 0 && advance <= 10 ? advance : null;
}

/** The rules of `get_fuel_load_alerts`, on the loads of one card in order. */
function alertsOfCard(loads) {
  const byDay = new Map();
  return loads.flatMap((load, i) => {
    const before = loads[i - 1];
    const day = mxDay(load.time);
    const nth = (byDay.get(day) ?? 0) + 1;
    byDay.set(day, nth);
    const tank = load.unit && (load.unit.standard?.[5] ?? 60);
    const found = [];
    const alert = (code, severity, message) => found.push({ code, severity, message });
    const { odometer_start: start, odometer_end: end } = load;
    const advance = repeatedAfter(before, load);
    if (advance !== null)
      alert(
        'doble_carga',
        'alta',
        `Segunda carga del ${mxShortDay(load.time)}, ${fmt(advance)} km después de la de las ${mxHour(before.time)}: revisa si se cargó dos veces.`,
      );
    if (tank && load.liters > tank)
      alert(
        'carga_mayor_tanque',
        'alta',
        `Cargó ${fmt(load.liters)} L y el tanque de ${load.unit.name} es de ${fmt(tank)} L.`,
      );
    if (nth > 2)
      alert(
        'mas_de_2_cargas',
        'media',
        `Es la carga número ${nth} de la tarjeta el ${mxShortDay(load.time)}.`,
      );
    if (!start && !end)
      alert(
        'odometro_no_capturado',
        'media',
        'No se capturó el odómetro en la bomba (quedó en 0).',
      );
    else if (end < start)
      alert(
        'odometro_invalido',
        'media',
        `El odómetro tecleado bajó de ${fmt(start)} a ${fmt(end)}.`,
      );
    if (before && before.fuel_kind !== load.fuel_kind)
      alert(
        'combustible_mezclado',
        'media',
        `Con la misma tarjeta antes cargó ${before.fuel_kind} y ahora ${load.fuel_kind}.`,
      );
    if (load.unit && load.fuel_kind !== 'gasolina')
      alert(
        'producto_incorrecto',
        'media',
        `Cargó ${load.fuel_kind} y ${load.unit.name} usa gasolina.`,
      );
    return found.map((item) => ({
      ...item,
      load_id: load.id,
      card_number: load.card.card_number,
      unit_id: load.unit?.id ?? null,
      loaded_at: iso(load.time),
    }));
  });
}

/** The rule of `get_unit_km`: the first and last reading of the period, or the GPS without them. */
function kmOf({ readings, habits, from, to, now }) {
  const start = midnight(from);
  const end = midnight(to) + DAY;
  const inside = readings.filter((r) => r.time > start && r.time < end);
  const before = readings.findLast((r) => r.time <= start && r.time >= start - 7 * DAY);
  const first = before ?? inside[0];
  const last = inside.at(-1);
  const warnings = [];
  if (first && last && last.time > first.time) {
    const km = last.value - first.value;
    const gps = habits.gps ? Math.round(km * habits.gpsFactor) : null;
    const info = (code, message) => warnings.push({ code, severity: 'info', message });
    if (first.time > start + DAY)
      info(
        'inicial_tardia',
        `No hay lectura al inicio del periodo: se toma la del ${mxShortDay(first.time)} ${mxHour(first.time)}.`,
      );
    if (last.time < end - DAY)
      info(
        'final_anticipada',
        `La última lectura del periodo es del ${mxShortDay(last.time)} ${mxHour(last.time)}: lo recorrido después no se cuenta.`,
      );
    if (gps && Math.abs(km - gps) / gps > 0.25)
      warnings.push({
        code: 'gps_vs_tablero',
        severity: 'aviso',
        message: `El GPS marca ${fmt(gps)} km y las lecturas del tablero ${fmt(km)} km.`,
      });
    return { km, source: 'tablero', gps, first, last, count: inside.length, warnings };
  }
  if (!habits.gps || readings.length < 2) return { km: null, count: inside.length, warnings };
  // Its average day, up to this moment.
  const perDay = (readings.at(-1).value - readings[0].value) / HISTORY_DAYS;
  const until = Math.min(end, now);
  const km = Math.round((perDay * (until - start)) / DAY);
  const value = readings.at(-1).value;
  return {
    km,
    source: 'gps',
    gps: km,
    first: { time: start, value },
    last: { time: until, value: value + km },
    count: 0,
    warnings,
  };
}

function explain({ km, model, liters, light, rend }) {
  if (km === null) return 'Sin lecturas de odómetro de la unidad en el periodo.';
  if (!model) return 'Modelo sin rendimiento estándar: no se calcula lo esperado.';
  if (!liters) return 'Sin cargas de combustible en el periodo.';
  const min = model[3];
  if (light === 'verde') return `Rindió ${fmt(round(rend, 1))} km/L; su mínimo es ${min} km/L.`;
  return `Cargó ${fmt(Math.round(liters))} L pero el odómetro de la unidad solo avanzó ${fmt(km)} km: con su rendimiento mínimo (${min} km/L) se justifican ${fmt(Math.round(km / min))} L.`;
}

function lightOf({ km, model, liters, rend }) {
  if (km === null || !model || !liters) return 'gris';
  if (rend >= model[3]) return 'verde';
  return rend >= 0.8 * model[3] ? 'amarillo' : 'rojo';
}

/**
 * Every table of the module. `units` = the units on screen (with brand and model) and `drivers` =
 * who has them, both with their real ids and names, which the masking changes. `story` = the unit
 * of the manual.
 */
export function buildFuel({ units, drivers, companyId, now, story }) {
  const inStory = (unit) => Number(unit.id === story);
  const vehicles = units.filter(isVehicle);
  const others = standardsFor(vehicles);
  const keyOf = (unit) => (unit.model ?? '').toUpperCase().replaceAll(/[^A-Z0-9]/g, '');
  const fleet = vehicles
    .sort((a, b) => inStory(b) - inStory(a))
    .map((unit) => ({ ...unit, standard: standardOf(unit) ?? others.get(keyOf(unit)) }));
  const standards = [
    ...MODELS.filter((model) => fleet.some((unit) => unit.standard === model)),
    ...[...others.values()].filter(Boolean),
  ];
  const base = { company_id: companyId, deleted_at: null };
  const driverOf = (unit) => drivers.find((d) => d.unit_ids?.includes(unit.id))?.full_name ?? null;
  const projectOf = (i) => PROJECTS[i % 4] ?? null;

  const aliases = [
    ...ALIASES.filter(([, key]) => standards.some((standard) => standard[0] === key)),
    ...[...others.values()].filter(Boolean).map(([key]) => [key, key]),
  ];

  let cards = 0;
  const cardOf = (more) => {
    cards += 1;
    return {
      ...base,
      id: fakeId('fuelCard', cards),
      // Mixed on purpose: the list, ordered by number, shows every kind of card on its first page.
      card_number: String(410_000 + ((cards * 389) % 997)),
      brand: null,
      status: 'activa',
      usage: 'vehiculo',
      cost_center: null,
      subarea: null,
      area: null,
      unit_id: null,
      suggested_unit_id: null,
      link_status: 'confirmada',
      link_note: null,
      link_warning: null,
      unit: null,
      suggested: null,
      ...more,
    };
  };
  const linked = fleet.map((unit, i) =>
    cardOf({
      eco: unit.name,
      holder_name: driverOf(unit) ?? FAKE_PEOPLE[30 + (i % 20)],
      unit_id: unit.id,
      unit: { name: unit.name },
      link_status: i % 7 === 2 ? 'manual' : 'confirmada',
      link_warning: i % 13 === 5 ? 'conductor_distinto' : null,
    }),
  );
  const suggestedUnits = fleet.slice(1, 3);
  const suggestedCards = suggestedUnits.map((unit, i) =>
    cardOf({
      eco: null,
      holder_name: driverOf(unit) ?? FAKE_PEOPLE[50 + i],
      suggested_unit_id: unit.id,
      suggested: { name: unit.name },
      link_status: 'sugerida',
      link_note: 'El conductor coincide y solo tiene esa unidad asignada.',
    }),
  );
  const unlinked = [
    cardOf({ eco: null, holder_name: FAKE_PEOPLE[52], link_status: 'sin_unidad' }),
    cardOf({
      eco: null,
      holder_name: FAKE_PEOPLE[53],
      link_status: 'revision',
      link_note: 'Varias unidades con ese ECO.',
    }),
    cardOf({
      eco: null,
      holder_name: FAKE_PEOPLE[54],
      link_status: 'sin_unidad',
      status: 'inactiva',
    }),
  ];
  const tanks = ['Tanque Patio Norte', 'Tanque Obra Bajío'].map((holder_name) =>
    cardOf({ eco: null, holder_name, usage: 'tanque', link_status: 'sin_unidad' }),
  );
  const fuel_cards = [...linked, ...suggestedCards, ...unlinked, ...tanks].sort((a, b) =>
    a.card_number.localeCompare(b.card_number),
  );

  let loadsMade = 0;
  const id = () => {
    loadsMade += 1;
    return fakeId('fuelLoad', loadsMade);
  };
  const byUnit = new Map(
    fleet.map((unit, i) => [
      unit.id,
      loadsOfUnit({ unit, i, card: linked[i], driver: linked[i].holder_name, now, id }),
    ]),
  );
  const loose = (card, i, every, liters, product) =>
    Array.from({ length: Math.floor(HISTORY_DAYS / every) + 1 }, (_, n) => ({
      id: id(),
      card,
      unit: null,
      time: timeOf(now, HISTORY_DAYS - (HISTORY_DAYS % every) - n * every, i),
      price: PRICE[product],
      product,
      fuel_kind: product === 'diesel' ? 'diesel' : 'gasolina',
      liters,
      amount: round(liters * PRICE[product]),
      odometer_start: product === 'diesel' ? 0 : 61_000 + i * 900 + n * 310,
      odometer_end: product === 'diesel' ? 0 : 61_310 + i * 900 + n * 310,
      station: STATIONS[i % STATIONS.length],
      driver: card.holder_name,
    }));
  const cardLoads = [
    ...byUnit.values(),
    loose(suggestedCards[0], 41, 5, 38.4, 'magna'),
    loose(suggestedCards[1], 44, 6, 31.7, 'magna'),
    loose(unlinked[0], 47, 7, 35.2, 'magna'),
    loose(tanks[0], 50, 5, 400, 'diesel'),
    loose(tanks[1], 53, 8, 350, 'diesel'),
  ];
  const all = cardLoads.flat().sort((a, b) => a.time - b.time);
  const suggestionOf = (load) => load.card.suggested_unit_id && load.card.suggested;

  const readingsOf = (unit) =>
    byUnit
      .get(unit.id)
      .filter((l) => l.odometer_end > 0 && l.odometer_end >= l.odometer_start)
      .map((l) => ({ time: l.time, value: l.odometer_end }));

  const inPeriod = (list, { from, to }) =>
    list.filter((l) => l.time >= midnight(from) && l.time < midnight(to) + DAY);

  const unitKm = (period) =>
    fleet.map((unit, i) => ({
      unit,
      i,
      project: projectOf(i),
      driver: driverOf(unit),
      ...kmOf({ readings: readingsOf(unit), habits: habitsOf(i), now, ...period }),
    }));

  const alerts = (period) =>
    cardLoads
      .filter((loads) => loads[0]?.card.usage === 'vehiculo')
      .flatMap((loads) => alertsOfCard(inPeriod(loads, period)))
      .sort((a, b) => a.loaded_at.localeCompare(b.loaded_at));

  const performance = (period) => {
    const loadAlerts = alerts(period);
    const rows = unitKm(period).map(({ unit, project, driver, km, source, gps, ...found }) => {
      const model = unit.standard;
      const loads = byUnit.get(unit.id);
      const counted =
        km === null
          ? inPeriod(loads, period)
          : loads.filter((l) => l.time > found.first.time && l.time <= found.last.time);
      const liters = round(sum(counted, (l) => l.liters));
      const amount = round(sum(counted, (l) => l.amount));
      const price = liters ? amount / liters : null;
      const rend = km !== null && liters ? km / liters : null;
      const light = lightOf({ km, model, liters, rend });
      const measured = light !== 'gris';
      const expected = model ? (model[3] + model[4]) / 2 : null;
      const excess = measured ? Math.max(0, liters - km / model[3]) : null;
      const serious = new Set(['lectura_cero', 'lectura_menor', 'gps_vs_tablero']);
      return {
        unit_id: unit.id,
        unit_name: unit.name,
        model: unit.model ?? null,
        model_key: model?.[0] ?? null,
        standard_label: model?.[1] ?? null,
        min_value: model?.[3] ?? null,
        max_value: model?.[4] ?? null,
        expected_value: expected,
        project_code: project?.[0] ?? null,
        project_name: project?.[1] ?? null,
        driver_name: driver,
        km_unidad: km,
        km_source: source ?? null,
        start_at: found.first ? iso(found.first.time) : null,
        end_at: found.last ? iso(found.last.time) : null,
        loads_count: counted.length,
        liters,
        amount,
        avg_price: price,
        km_gps: gps ?? null,
        rend_real: rend,
        liters_expected: measured ? km / expected : null,
        amount_expected: measured ? (km / expected) * price : null,
        liters_max: measured ? km / model[3] : null,
        excess_liters: excess,
        excess_amount: excess === null ? null : excess * price,
        semaforo: light,
        explanation: explain({ km, model, liters, light, rend }),
        alerts: found.warnings.filter((w) => serious.has(w.code)),
        load_alerts: loadAlerts.filter((a) => a.unit_id === unit.id).length,
      };
    });
    return rows
      .filter((row) => row.km_unidad !== null || row.loads_count > 0)
      .sort(
        (a, b) =>
          (b.excess_amount ?? -1) - (a.excess_amount ?? -1) ||
          a.unit_name.localeCompare(b.unit_name, 'es'),
      );
  };

  const kmRows = (period) =>
    unitKm(period)
      .map(({ unit, project, driver, km, source, gps, first, last, count, warnings }) => ({
        unit_id: unit.id,
        unit_name: unit.name,
        model: unit.model ?? null,
        plate: unit.plate,
        unit_type: unit.type,
        project_code: project?.[0] ?? null,
        project_name: project?.[1] ?? null,
        driver_name: driver,
        meter_kind: 'km',
        start_value: km === null ? null : first.value,
        start_at: km === null ? null : iso(first.time),
        end_value: km === null ? null : last.value,
        end_at: km === null ? null : iso(last.time),
        advance: km,
        readings_count: count,
        status: km === null ? 'sin_lecturas' : 'ok',
        km_source: source ?? null,
        km_gps: gps ?? null,
        warnings,
      }))
      .sort((a, b) => a.unit_name.localeCompare(b.unit_name, 'es'));

  const kmDaily = (period) =>
    unitKm(period).flatMap(({ unit, source, first, last }) => {
      if (source !== 'tablero') return [];
      const days = new Map();
      let before = first;
      for (const reading of readingsOf(unit)) {
        if (reading.time <= first.time || reading.time > last.time) continue;
        const day = mxDay(reading.time);
        days.set(day, (days.get(day) ?? 0) + reading.value - before.value);
        before = reading;
      }
      return [...days].map(([day, advance]) => ({
        unit_id: unit.id,
        day,
        advance,
        accumulated_since: null,
      }));
    });

  const daily = (period) => {
    const measured = new Map(
      performance(period)
        .filter((row) => row.semaforo !== 'gris')
        .map((row) => [row.unit_id, row]),
    );
    const real = inPeriod(all, period).filter((l) => l.card.usage === 'vehiculo');
    const km = kmDaily(period).filter((d) => measured.has(d.unit_id));
    const days = Math.round((midnight(period.to) - midnight(period.from)) / DAY) + 1;
    return Array.from({ length: days }, (_, n) => {
      const day = mxDay(midnight(period.from) + n * DAY);
      return {
        day,
        amount_real: round(
          sum(
            real.filter((l) => mxDay(l.time) === day),
            (l) => l.amount,
          ),
        ),
        amount_expected: round(
          sum(
            km.filter((d) => d.day === day),
            (d) => {
              const row = measured.get(d.unit_id);
              return (d.advance / row.expected_value) * row.avg_price;
            },
          ),
        ),
      };
    });
  };

  const summary = (period) => {
    const loads = inPeriod(all, period);
    const without = loads.filter((l) => l.card.usage === 'vehiculo' && !l.unit);
    return [
      {
        loads_count: loads.length,
        liters: round(sum(loads, (l) => l.liters)),
        amount: round(sum(loads, (l) => l.amount)),
        without_unit_count: without.length,
        without_unit_amount: round(sum(without, (l) => l.amount)),
      },
    ];
  };

  const tankRows = (period) =>
    tanks.map((card) => {
      const loads = inPeriod(all, period).filter((l) => l.card === card);
      return {
        card_id: card.id,
        card_number: card.card_number,
        holder_name: card.holder_name,
        loads_count: loads.length,
        liters: sum(loads, (l) => l.liters),
        amount: round(sum(loads, (l) => l.amount)),
      };
    });

  /** Whoever loaded: as the catalog names them, with a warning, or not identified yet. */
  const driverLink = (load) => {
    const place = load.unit ? fleet.indexOf(load.unit) : -1;
    if (place === 2)
      return {
        driver_id: null,
        driver_link_status: 'no_identificado',
        driver_link_note: 'Ningún conductor coincide con ese nombre.',
      };
    const warn = place === 6;
    return {
      driver_id: fakeId('driver', 1),
      driver_link_status: warn ? 'aviso' : 'confirmado',
      driver_link_note: warn ? 'Conductor distinto al asignado a la unidad.' : null,
    };
  };

  const loadRows = ({ from, to }) =>
    all
      .filter((l) => l.time >= Date.parse(from) && l.time < Date.parse(to))
      .map((l) => ({
        id: l.id,
        card_id: l.card.id,
        card_number: l.card.card_number,
        movement_id: l.id.slice(-6),
        loaded_at: iso(l.time),
        product: l.product,
        fuel_kind: l.fuel_kind,
        price: l.price,
        liters: l.liters,
        amount: l.amount,
        odometer_start: l.odometer_start,
        odometer_end: l.odometer_end,
        station_name: l.station,
        eco: l.card.eco,
        driver_name: l.driver,
        efecticard_driver_name: l.driver,
        ...(l.card.usage === 'tanque' ? {} : driverLink(l)),
        usage: l.card.usage,
        unit_id: l.unit?.id ?? null,
        unit_resolution: l.unit ? 'tarjeta' : 'sin_unidad',
      }));

  const suggestions = (ids) =>
    all
      .filter((l) => ids.includes(l.id) && suggestionOf(l))
      .map((l) => ({
        load_id: l.id,
        unit_id: l.card.suggested_unit_id,
        unit_name: l.card.suggested.name,
        reason: 'conductor',
      }));

  const tables = {
    fuel_cards,
    fuel_imports: [
      {
        ...base,
        id: fakeId('fuelImport', 1),
        kind: 'consumos',
        format: 'consulta',
        file_name: 'consumos_de_la_semana.xls',
        period_from: mxDay(now - 6 * DAY),
        period_to: mxDay(now),
        rows_total: 58,
        inserted: 52,
        updated: 0,
        duplicates: 6,
        rejected: 0,
        created_at: iso(now - 25 * MINUTE),
      },
    ],
    fuel_standards: standards
      .map(([model_key, label, , min, max], i) => ({
        ...base,
        id: fakeId('fuelStandard', i + 1),
        model_key,
        label,
        metric: 'km_l',
        min_value: min,
        max_value: max,
        expected_value: (min + max) / 2,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, 'es')),
    fuel_model_aliases: aliases.map(([alias, model_key], i) => ({
      ...base,
      id: fakeId('fuelAlias', i + 1),
      alias,
      model_key,
    })),
    fuel_settings: [{ ...base, min_minutes_between_loads: MIN_MINUTES }],
    projects: PROJECTS.map(([code, name, daily_fuel_cap], i) => ({
      ...base,
      id: fakeId('project', i + 1),
      code,
      name,
      daily_fuel_cap,
    })),
    odometer_readings: storyReadings(readingsOf(fleet[0])),
  };
  return {
    tables,
    reports: {
      get_fuel_performance: performance,
      get_fuel_daily: daily,
      get_fuel_summary: summary,
      get_fuel_tanks: tankRows,
      get_fuel_load_alerts: alerts,
      get_unit_km: kmRows,
      get_unit_km_daily: kmDaily,
      fuel_loads_resolved: loadRows,
    },
    suggestions,
    controls: controlRows({ fleet, linked, projectOf }),
  };
}

/** The odometer of the unit of the manual, from its three sources: the latest reading first. */
function storyReadings(readings) {
  const latest = readings.slice(-9);
  const row = (time, value, source, comment, created_by = null) => ({
    time,
    value,
    source,
    comment,
    created_by,
  });
  const PUMP = 'Carga de Efecticard (odómetro final)';
  const rows = latest.map((r) => row(r.time, r.value, 'efecticard', PUMP));
  // Halfway between two loads: what the monitor and the admin read on the dashboard photo.
  const between = (i, source, comment, person) => {
    const [a, b] = [latest[i], latest[i + 1]];
    if (!a || !b) return;
    const value = Math.round((a.value + b.value) / 2);
    const morning = midnight(mxDay((a.time + b.time) / 2)) + 8 * 60 * MINUTE + 12 * MINUTE;
    rows.push(row(morning, value, source, comment, person));
  };
  between(6, 'monitoreo', null, fakeId('person', 2));
  between(2, 'captura_manual', 'Foto del tablero en el patio', fakeId('person', 1));
  return rows
    .sort((a, b) => b.time - a.time)
    .map(({ time, ...reading }, i) => ({
      ...reading,
      id: fakeId('reading', i + 1),
      read_at: iso(time),
      meter_kind: 'km',
      is_meter_reset: false,
      deleted_at: null,
    }));
}

/** The rule of `get_fuel_card_controls`: what is recommended, what the card has, what is missing. */
function controlRows({ fleet, linked, projectOf }) {
  const issuesOf = (c) => {
    if (!c)
      return [{ code: 'sin_captura', message: 'Falta capturar lo que tiene hoy en Efectinet.' }];
    const rules = [
      [!c.max_liters, 'tanque_sin_limite', 'Capacidad del tanque sin límite.'],
      [c.fuel_allowed === 'todos', 'combustible_todos', 'Permite cualquier combustible.'],
      [
        c.min_minutes_between < 60,
        'frecuencia_libre',
        'Sin frecuencia mínima entre cargas (menos de 60 min).',
      ],
      [c.odometer_mode === 'no', 'odometro_no', 'No pide odómetro.'],
      [!c.yield_target, 'rendimiento_apagado', 'Rendimiento en 0 (sin control).'],
    ];
    return rules.filter(([off]) => off).map(([, code, message]) => ({ code, message }));
  };
  return fleet
    .map((unit, i) => {
      const model = unit.standard;
      const expected = model ? (model[3] + model[4]) / 2 : null;
      const recommended = {
        max_liters: model?.[5] ?? null,
        fuel_allowed: 'magna',
        min_minutes_between: MIN_MINUTES,
        odometer_mode: 'restrictivo',
        yield_target: expected,
        yield_tolerance_pct: model
          ? Math.round(((model[4] - model[3]) / 2 / expected) * 100)
          : null,
        daily_amount_cap: projectOf(i)?.[2] ?? null,
      };
      // Some cards are right, some half done, and some were never looked at.
      const open = { min_minutes_between: 0, odometer_mode: 'no', yield_target: 0 };
      const actual = [
        { ...recommended, min_minutes_between: 0 },
        { ...recommended, max_liters: recommended.max_liters ?? 60, yield_target: expected ?? 10 },
        { ...recommended, ...open, max_liters: 0, fuel_allowed: 'todos', yield_tolerance_pct: 0 },
        null,
      ][i % 4];
      const empty = Object.fromEntries(Object.keys(recommended).map((key) => [key, null]));
      return {
        card_id: linked[i].id,
        card_number: linked[i].card_number,
        eco: linked[i].eco,
        holder_name: linked[i].holder_name,
        card_status: linked[i].status,
        unit_id: unit.id,
        unit_name: unit.name,
        project_name: projectOf(i)?.[1] ?? null,
        rec_max_liters: recommended.max_liters,
        rec_fuel: recommended.fuel_allowed,
        rec_min_minutes: recommended.min_minutes_between,
        rec_odometer: recommended.odometer_mode,
        rec_yield: recommended.yield_target,
        rec_tolerance_pct: recommended.yield_tolerance_pct,
        rec_daily_cap: recommended.daily_amount_cap,
        ...(actual ?? empty),
        issues: issuesOf(actual),
      };
    })
    .sort(
      (a, b) =>
        (b.unit_id === fleet[0].id) - (a.unit_id === fleet[0].id) ||
        a.unit_name.localeCompare(b.unit_name, 'es'),
    );
}

const TABLES = new Set([
  'fuel_cards',
  'fuel_imports',
  'fuel_standards',
  'fuel_model_aliases',
  'fuel_settings',
  'odometer_readings',
]);
const REPORTS = new Set([
  'get_fuel_performance',
  'get_fuel_daily',
  'get_fuel_summary',
  'get_fuel_tanks',
  'get_fuel_load_alerts',
  'get_unit_km',
  'get_unit_km_daily',
  'fuel_loads_resolved',
  'fuel_load_suggestions',
  'get_fuel_card_controls',
]);
const NOT_COLUMNS = new Set(['select', 'order', 'limit', 'offset']);

/** Does this layer answer the question? The projects, only when their fuel cap is asked. */
export const isFuelQuestion = (table, query) =>
  TABLES.has(table) ||
  (table.startsWith('rpc/') && REPORTS.has(table.slice(4))) ||
  (table === 'projects' && !!query.get('select')?.includes('daily_fuel_cap'));

/** The rows PostgREST would give for this question, from the invented fuel. */
export function fuelAnswer({ table, query, body, fuel }) {
  if (table === 'rpc/fuel_load_suggestions') return fuel.suggestions(body.p_load_ids);
  if (table === 'rpc/get_fuel_card_controls') return fuel.controls;
  if (table.startsWith('rpc/')) {
    return fuel.reports[table.slice(4)]({ from: body.p_from, to: body.p_to });
  }
  // The page of a unit: any unit a capture opens tells the story of the manual.
  if (table === 'odometer_readings') return fuel.tables.odometer_readings;
  const filters = [...query].filter(([column]) => !NOT_COLUMNS.has(column));
  return fuel.tables[table].filter((row) =>
    filters.every(([column, rule]) => matches(row, column, rule)),
  );
}
