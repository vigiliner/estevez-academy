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
//   blur     optional selectors blurred in the picture (the map: where a client's vehicles are).
//   fakeData optional Edge Function answered with fictitious data (./fake-trip.mjs).
//   hide     optional selectors left out of the picture.
//
// Rule (production): only URLs and tabs. The runner refuses any other click and any typing; the
// write guard (./guard.mjs) is the safety net, not the permission.

/** Google Maps canvas: real positions of real vehicles are never published sharp. */
export const MAP = ['.gm-style'];

/** Six hours of an ordinary day in Mexico City time: the range of the fictitious trip. */
const TRIP = 'unit=:id&from=2026-12-15T14:00:00.000Z&to=2026-12-15T20:00:00.000Z';

const draft = (id, url, more = {}) => ({ id, url, waitFor: 'main', ...more });

/**
 * Exploration of the Super Administrator panel (drafts outside the repo, never in public/): the
 * screens of every module, to write the manuals with the exact names. Module by module.
 */
export const EXPLORE = [
  // Configuration catalog: the first, harmless test screen of the pipeline.
  draft('vg-ex-tipos-unidad', '/super/settings/unit-types'),
  // Monitoreo
  draft('vg-ex-dashboard', '/super'),
  draft('vg-ex-mapa', '/super/map', { blur: MAP, wait: 3000 }),
  draft('vg-ex-unidades', '/super/units'),
  draft('vg-ex-unidad', '/super/units/:id', {
    find: { table: 'units', filter: 'deleted_at=is.null' },
    blur: MAP,
  }),
  draft('vg-ex-gps', '/super/gps'),
  draft('vg-ex-telefonos', '/super/phones'),
  draft('vg-ex-bitacora-gps', '/super/bitacora-gps'),
  draft('vg-ex-conductores-internos', '/super/drivers/internal'),
  draft('vg-ex-conductores-externos', '/super/drivers/external'),
  draft('vg-ex-geocercas', '/super/geofences', { blur: MAP }),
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
  draft('vg-ex-marcas', '/super/settings/vehicle-models'),
  // Gestión
  draft('vg-ex-empresas', '/super/companies'),
  draft('vg-ex-usuarios', '/super/users'),
  draft('vg-ex-perfiles', '/super/access-profiles'),
];

/** Final captures, added module by module once the exploration is reviewed. */
export const SHOTS = [];
