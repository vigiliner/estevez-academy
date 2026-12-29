// The Vigiliner screenshots, as data (same fields as ../shots.mjs):
//
//   id       unique key, used with `--only`.
//   out      path inside public/ WITHOUT extension (`<out>.webp` and `<out>@2x.webp`).
//   url      Vigiliner path to open. `:id` is replaced with the record `find` returns.
//   find     { table, filter, order }: an example row, looked up inside the page (id only).
//   waitFor  CSS selector that must be visible before capturing.
//   clip     optional CSS selector to crop to (default: the whole viewport).
//   storage  optional localStorage values set before the page opens (a list or cards view…),
//            so no toggle is ever clicked.
//   blur     optional selectors blurred in the picture.
//   role     optional: company_admin, monitor or viewer; the screen as that role (./demo.mjs).
//   fakeData optional Edge Function answered with fictitious data (./fake-trip.mjs).
//   hide     optional selectors left out of the picture.
//
// Rule (production): only URLs and tabs. The runner refuses any other click and any typing; the
// write guard (./guard.mjs) is the safety net, not the permission.

import { STORY_ORDER } from './demo-taller.mjs';

/** Six hours of an ordinary day in Mexico City time: the range of the fictitious trip. */
const TRIP = 'unit=:id&from=2026-12-15T14:00:00.000Z&to=2026-12-15T20:00:00.000Z';

const draft = (id, url, more = {}) => ({ id, url, waitFor: 'main', ...more });

/** A final picture: the useful area of the screen, without the menu. */
const finalOf =
  (module) =>
  (id, out, url, more = {}) => ({
    id,
    out: `products/vigiliner/${module}/${out}`,
    url,
    waitFor: 'main',
    clip: 'main',
    ...more,
  });
const final = finalOf('monitoreo');
const taller = finalOf('taller');
const AN_ACTIVE_UNIT = { table: 'units', filter: 'deleted_at=is.null&gps_has_reported=is.true' };
/** The unit of the story (EJ-101): the same one in every picture, with someone driving it. */
const STORY_UNIT = {
  table: 'units',
  filter: 'deleted_at=is.null&gps_has_reported=is.true&condicion=eq.Assigned',
  order: 'id.asc',
  story: true,
};

/**
 * Exploration of the Super Administrator panel (drafts outside the repo, never in public/): the
 * screens of every module, to write the manuals with the exact names. Module by module.
 */
export const EXPLORE = [
  // Configuration catalog: the first, harmless test screen of the pipeline.
  draft('vg-ex-tipos-unidad', '/super/settings/unit-types'),
  // Monitoreo
  draft('vg-ex-dashboard', '/super'),
  draft('vg-ex-mapa', '/super/map', { wait: 4000 }),
  draft('vg-ex-unidades', '/super/units'),
  draft('vg-ex-unidad', '/super/units/:id', {
    find: { table: 'units', filter: 'deleted_at=is.null' },
  }),
  draft('vg-ex-gps', '/super/gps'),
  draft('vg-ex-telefonos', '/super/phones'),
  draft('vg-ex-bitacora-gps', '/super/bitacora-gps'),
  draft('vg-ex-conductores-internos', '/super/drivers/internal'),
  draft('vg-ex-conductores-externos', '/super/drivers/external'),
  draft('vg-ex-geocercas', '/super/geofences', { wait: 4000 }),
  draft('vg-ex-incidencias', '/super/incidents'),
  draft('vg-ex-alertas', '/super/alerts'),
  // Opens already generated (the link carries unit and range), with a fictitious trip.
  draft('vg-ex-rep-velocidad', `/super/reports/velocidad-y-deteccion?${TRIP}`, {
    find: { table: 'units', filter: 'deleted_at=is.null' },
    fakeData: 'unit-speed-report',
    wait: 3000,
  }),
  draft('vg-ex-rep-comandos', '/super/reports/historial-de-comandos'),
  draft('vg-ex-rep-bitacora', '/super/reports/bitacora'),
  draft('vg-ex-rep-desconexiones', '/super/reports/desconexiones'),
  draft('vg-ex-condiciones', '/super/settings/unit-conditions'),
  draft('vg-ex-modelos-gps', '/super/settings/gps-models'),
  draft('vg-ex-sms', '/super/sms'),
  draft('vg-ex-marcas', '/super/settings/vehicle-models'),
  // The company panel, role by role
  draft('vg-ex-admin-dashboard', '/app', { role: 'company_admin' }),
  draft('vg-ex-admin-mapa', '/app/map', { role: 'company_admin', wait: 4000 }),
  draft('vg-ex-admin-unidades', '/app/vehicles', { role: 'company_admin' }),
  draft('vg-ex-monitor-mapa', '/app/map', { role: 'monitor', wait: 4000 }),
  draft('vg-ex-monitor-unidades', '/app/vehicles', { role: 'monitor' }),
  draft('vg-ex-monitor-geocercas', '/app/geofences', { role: 'monitor', wait: 4000 }),
  draft('vg-ex-consulta-mapa', '/app/map', { role: 'viewer', wait: 4000 }),
  // Taller Mecánico (its data is always the invented workshop of ./demo-taller.mjs)
  ...[
    ['dashboard', '/app/taller'],
    ['reportes', '/app/taller/reportes'],
    ['ordenes', '/app/taller/ordenes'],
    ['orden', `/app/taller/ordenes/${STORY_ORDER}`],
    ['requisiciones', '/app/taller/requisiciones'],
    ['mantenimientos', '/app/taller/mantenimientos'],
    ['refacciones', '/app/taller/refacciones'],
    ['unidades', '/app/taller/unidades'],
    ['proveedores', '/app/taller/proveedores'],
    ['servicios', '/app/taller/servicios'],
  ].map(([id, url]) => draft(`vg-ex-taller-${id}`, url, { role: 'company_admin' })),
  draft('vg-ex-taller-planes', '/app/taller/mantenimientos', {
    role: 'company_admin',
    actions: [{ click: '[role="tab"]:has-text("Planes")' }],
  }),
  draft('vg-ex-taller-unidad', '/app/vehicles/:id?tab=mantenimiento', {
    role: 'company_admin',
    find: { table: 'units', filter: 'deleted_at=is.null&gps_has_reported=is.true' },
  }),
  draft('vg-ex-taller-monitor', '/app/taller/reportes', { role: 'monitor' }),
  // The public page of the driver: only its first step, because nothing is typed in production.
  draft('vg-ex-taller-reportar', '/reportar', {
    waitFor: 'form',
    viewport: { width: 420, height: 760 },
  }),
  // Trámites Vehiculares (its data is always the invented paperwork of ./demo-tramites.mjs)
  ...[
    ['dashboard', '/app/tramites'],
    ['vencimientos', '/app/tramites/vencimientos'],
    ['registro', '/app/tramites/registro'],
    ['licencias', '/app/tramites/licencias'],
    ['unidades', '/app/tramites/unidades'],
    ['tipos', '/app/tramites/tipos'],
  ].map(([id, url]) => draft(`vg-ex-tramites-${id}`, url, { role: 'company_admin' })),
  ...['company_admin', 'monitor', 'viewer'].map((role) =>
    draft(`vg-ex-tramites-unidad-${role}`, '/app/vehicles/:id?tab=tramites', {
      role,
      find: { table: 'units', filter: 'deleted_at=is.null&gps_has_reported=is.true' },
    }),
  ),
  // Combustible (its data is always the invented fuel of ./demo-combustible.mjs)
  ...[
    ['dashboard', '/app/combustible'],
    ['cargas', '/app/combustible/cargas'],
    ['consumo', '/app/combustible/consumo'],
    ['tarjetas', '/app/combustible/tarjetas'],
    ['controles', '/app/combustible/controles'],
    ['estandares', '/app/combustible/estandares'],
    ['kilometraje', '/app/combustible/kilometraje'],
  ].map(([id, url]) =>
    draft(`vg-ex-combustible-${id}`, url, { role: 'company_admin', find: STORY_UNIT }),
  ),
  ...['company_admin', 'monitor'].map((role) =>
    draft(`vg-ex-combustible-unidad-${role}`, '/app/vehicles/:id?tab=combustible', {
      role,
      find: STORY_UNIT,
    }),
  ),
  // Gestión
  draft('vg-ex-empresas', '/super/companies'),
  draft('vg-ex-usuarios', '/super/users'),
  draft('vg-ex-perfiles', '/super/access-profiles'),
];

const tramites = (id, out, url, more) =>
  finalOf('tramites')(id, out, url, { ...more, find: STORY_UNIT });
const combustible = (id, out, url, more) =>
  finalOf('combustible')(id, out, url, { ...more, find: STORY_UNIT });
/** Administración: only the Super Administrador has it, with the invented GPS inventory. */
const administracion = (id, out, url, more = {}) =>
  finalOf('administracion')(id, `super/${out}`, url, {
    ...more,
    platform: true,
    find: STORY_UNIT,
  });
const daysAgo = (days) => new Date(Date.now() - days * 86_400_000).toISOString();
const COMMANDS = `unit=:id&from=${daysAgo(7)}&to=${daysAgo(0)}`;
const ADMIN = { role: 'company_admin' };
/** With the menu, because it is what tells one role from another. */
const MONITOR = { role: 'monitor', clip: undefined };

/** Short lists: a lower window leaves no empty half. */
const tall = (height) => ({ viewport: { width: 1440, height } });
const SHORT = tall(620);

/** Final captures, module by module. */
export const SHOTS = [
  // Monitoreo · Admin de empresa
  final('vg-mon-admin-01', 'admin/01-dashboard', '/app', ADMIN),
  final('vg-mon-admin-02', 'admin/02-mapa', '/app/map', { ...ADMIN, wait: 4000 }),
  final('vg-mon-admin-03', 'admin/03-unidades', '/app/vehicles', ADMIN),
  final('vg-mon-admin-04', 'admin/04-detalle-unidad', '/app/vehicles/:id', {
    ...ADMIN,
    find: AN_ACTIVE_UNIT,
  }),
  final('vg-mon-admin-05', 'admin/05-conductores-internos', '/app/drivers/internal', ADMIN),
  final('vg-mon-admin-06', 'admin/06-conductores-externos', '/app/drivers/external', ADMIN),
  final('vg-mon-admin-07', 'admin/07-usuarios', '/app/users', ADMIN),
  final('vg-mon-admin-08', 'admin/08-perfiles-de-acceso', '/app/access-profiles', ADMIN),
  final('vg-mon-admin-09', 'admin/09-geocercas', '/app/geofences', { ...ADMIN, wait: 4000 }),
  final('vg-mon-admin-10', 'admin/10-incidencias', '/app/incidents', ADMIN),
  final(
    'vg-mon-admin-11',
    'admin/11-velocidad-y-detencion',
    `/app/reports/velocidad-y-deteccion?${TRIP}`,
    {
      ...ADMIN,
      find: AN_ACTIVE_UNIT,
      fakeData: 'unit-speed-report',
      wait: 3000,
    },
  ),
  final('vg-mon-admin-12', 'admin/12-bitacora', '/app/reports/bitacora', { ...ADMIN, wait: 3000 }),
  // Monitoreo · Monitorista
  final('vg-mon-monitor-01', 'monitorista/01-mapa', '/app/map', { ...MONITOR, wait: 4000 }),
  final('vg-mon-monitor-02', 'monitorista/02-unidades', '/app/vehicles', MONITOR),
  final('vg-mon-monitor-03', 'monitorista/03-geocercas', '/app/geofences', {
    ...MONITOR,
    wait: 4000,
  }),
  // Monitoreo · Consulta
  final('vg-mon-consulta-01', 'consulta/01-mapa', '/app/map', {
    role: 'viewer',
    clip: undefined,
    wait: 4000,
  }),
  // Taller Mecánico · Admin de empresa
  ...[
    ['02-reportes', '/app/taller/reportes'],
    ['03-ordenes', '/app/taller/ordenes'],
    ['05-requisiciones', '/app/taller/requisiciones'],
    ['06-calendario', '/app/taller/mantenimientos'],
    ['08-refacciones', '/app/taller/refacciones'],
    ['10-proveedores', '/app/taller/proveedores'],
    ['11-servicios', '/app/taller/servicios'],
  ].map(([out, url]) =>
    taller(`vg-tal-admin-${out.slice(0, 2)}`, `admin/${out}`, url, { ...ADMIN, ...SHORT }),
  ),
  taller('vg-tal-admin-01', 'admin/01-dashboard', '/app/taller', ADMIN),
  taller(
    'vg-tal-admin-04',
    'admin/04-orden-de-trabajo',
    `/app/taller/ordenes/${STORY_ORDER}`,
    ADMIN,
  ),
  taller('vg-tal-admin-07', 'admin/07-planes', '/app/taller/mantenimientos', {
    ...ADMIN,
    ...SHORT,
    actions: [{ click: '[role="tab"]:has-text("Planes")' }],
  }),
  taller('vg-tal-admin-09', 'admin/09-historial-de-unidad', '/app/vehicles/:id?tab=mantenimiento', {
    ...ADMIN,
    ...SHORT,
    find: AN_ACTIVE_UNIT,
  }),
  // Taller Mecánico · Monitorista y conductor
  taller('vg-tal-monitor-01', 'monitorista/01-reportes', '/app/taller/reportes', {
    ...MONITOR,
    ...SHORT,
  }),
  taller('vg-tal-conductor-01', 'conductor/01-reportar', '/reportar', {
    waitFor: 'form',
    clip: undefined,
    viewport: { width: 420, height: 760 },
  }),
  // Trámites Vehiculares · Admin de empresa
  tramites('vg-tra-admin-01', 'admin/01-dashboard', '/app/tramites', { ...ADMIN, ...tall(1240) }),
  tramites('vg-tra-admin-02', 'admin/02-vencimientos', '/app/tramites/vencimientos', ADMIN),
  tramites('vg-tra-admin-03', 'admin/03-registro', '/app/tramites/registro', ADMIN),
  tramites('vg-tra-admin-04', 'admin/04-tramites-de-una-unidad', '/app/vehicles/:id?tab=tramites', {
    ...ADMIN,
    ...tall(1240),
  }),
  tramites('vg-tra-admin-05', 'admin/05-licencias', '/app/tramites/licencias', {
    ...ADMIN,
    ...tall(690),
  }),
  tramites('vg-tra-admin-06', 'admin/06-unidades', '/app/tramites/unidades', ADMIN),
  tramites('vg-tra-admin-07', 'admin/07-tipos', '/app/tramites/tipos', { ...ADMIN, ...SHORT }),
  // Trámites Vehiculares · Monitorista: only the page of a unit, without buttons
  tramites(
    'vg-tra-monitor-01',
    'monitorista/01-tramites-de-una-unidad',
    '/app/vehicles/:id?tab=tramites',
    {
      ...MONITOR,
    },
  ),
  // Combustible · Admin de empresa
  combustible('vg-com-admin-01', 'admin/01-dashboard', '/app/combustible', {
    ...ADMIN,
    ...tall(1800),
  }),
  combustible('vg-com-admin-02', 'admin/02-cargas', '/app/combustible/cargas', ADMIN),
  combustible('vg-com-admin-03', 'admin/03-real-vs-esperado', '/app/combustible/consumo', ADMIN),
  combustible('vg-com-admin-04', 'admin/04-tarjetas', '/app/combustible/tarjetas', ADMIN),
  combustible('vg-com-admin-05', 'admin/05-controles', '/app/combustible/controles', ADMIN),
  combustible('vg-com-admin-06', 'admin/06-estandares', '/app/combustible/estandares', {
    ...ADMIN,
    ...tall(1400),
  }),
  combustible('vg-com-admin-07', 'admin/07-kilometraje', '/app/combustible/kilometraje', ADMIN),
  combustible(
    'vg-com-admin-08',
    'admin/08-lecturas-de-una-unidad',
    '/app/vehicles/:id?tab=combustible',
    ADMIN,
  ),
  // Combustible · Monitorista: only the readings of a unit, without buttons
  combustible(
    'vg-com-monitor-01',
    'monitorista/01-lecturas-de-una-unidad',
    '/app/vehicles/:id?tab=combustible',
    MONITOR,
  ),
  // Administración de la plataforma · Super Administrador
  administracion('vg-adm-super-01', '01-empresas', '/super/companies', tall(700)),
  administracion('vg-adm-super-02', '02-usuarios', '/super/users'),
  administracion('vg-adm-super-03', '03-perfiles-de-acceso', '/super/access-profiles', SHORT),
  administracion('vg-adm-super-04', '04-dispositivos-gps', '/super/gps'),
  administracion('vg-adm-super-05', '05-telefonos', '/super/phones'),
  administracion('vg-adm-super-06', '06-bitacora-gps', '/super/bitacora-gps'),
  administracion('vg-adm-super-07', '07-entregas-programadas', '/super/bitacora-gps', {
    ...SHORT,
    actions: [{ click: '[role="tab"]:has-text("Programados")' }],
  }),
  administracion(
    'vg-adm-super-08',
    '08-historial-de-comandos',
    `/super/reports/historial-de-comandos?${COMMANDS}`,
  ),
  administracion(
    'vg-adm-super-09',
    '09-sin-senal-ahora',
    '/super/reports/desconexiones',
    tall(780),
  ),
  administracion(
    'vg-adm-super-10',
    '10-historial-de-desconexiones',
    '/super/reports/desconexiones',
    {
      actions: [{ click: '[role="tab"]:has-text("Historial")' }],
      viewport: { width: 1700, height: 900 }, // every column fits
    },
  ),
  administracion('vg-adm-super-11', '11-tipos-de-unidad', '/super/settings/unit-types'),
  administracion('vg-adm-super-12', '12-unidades', '/super/units'),
];
