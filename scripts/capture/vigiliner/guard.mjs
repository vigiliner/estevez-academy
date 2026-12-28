// Write guard for the screenshot runs against PRODUCTION Vigiliner. Same idea as the Odoo guard
// (../guard.mjs): every request goes through it and anything that could change data is aborted
// before it leaves the machine. Vigiliner talks to two places, and both are covered:
//
//  - The app itself (Cloudflare Worker): pages and assets are GET. Its API routes are POST and
//    they act on the real world (`/api/commands/send` sends a command to a GPS in a moving
//    vehicle), so every non-GET request to the app is blocked.
//  - Supabase (data, sign-in, files, Edge Functions), told apart by its paths:
//      /rest/v1/...      GET passes (PostgREST runs GET in a read-only transaction). POST only to
//                        the read-only functions of READ_RPCS; PATCH, PUT, DELETE never.
//      /auth/v1/...      the sign-in (`token`) and its second factor, only while logging in; after
//                        that, only the session refresh.
//      /storage/v1/...   GET passes, plus the POSTs that only sign or list file URLs.
//      /functions/v1/... never: Edge Functions invite and delete users, sync the ERP, etc.
//  - Google Maps: GET, plus the POST it uses to ask what to draw (MapsJsInternalService).
//  - Anything else that is not GET is blocked.

/**
 * Database functions the screens call with POST that only read. Each one is declared STABLE or
 * IMMUTABLE in the Vigiliner migrations (Postgres refuses a write inside them), checked one by one
 * on 2026-12-17. A function that is not here is blocked: add it only after checking the same.
 */
export const READ_RPCS = new Set([
  'calculate_bearing',
  'can_manage_access_profile',
  'can_manage_user_visible_units',
  'fuel_load_suggestions', // STABLE, checked on 2026-12-28
  'fuel_loads_resolved',
  'get_fleet_daily_mileage',
  'get_fuel_card_controls',
  'get_fuel_daily',
  'get_fuel_load_alerts',
  'get_fuel_performance',
  'get_fuel_performance_by_project',
  'get_fuel_summary',
  'get_fuel_tanks',
  'get_gps_gaps',
  'get_unit_km',
  'get_unit_km_daily',
  'get_unit_logbook',
  'has_role',
  'last_seen_driver_name',
  'list_invite_status',
  'maintenance_plan_editable_by_me',
  'purchase_request_draft_by_me',
  'taller_dashboard',
  'tramites_dashboard',
  'vehicle_catalog_options',
  'work_order_editable_by_me',
  'work_order_operable_by_me',
]);

/** App routes the screens call on their own when they open; they are blocked without failing. */
const QUIET_APP_ROUTES = [
  // Opening a unit marks its old unanswered commands as timed out: a write, so it never leaves.
  /^\/api\/commands\/sweep$/,
  // Cloudflare's visit statistics, sent by every page.
  /^\/cdn-cgi\/rum$/,
];

const READS = new Set(['GET', 'HEAD', 'OPTIONS']);
const GOOGLE_MAPS_READ = '/$rpc/google.internal.maps.mapsjs.v1.MapsJsInternalService/';
const STORAGE_READ = /^\/storage\/v1\/object\/(sign|list)\//;

const allow = (what) => ({ allow: true, what });
const block = (what, quiet = false) => ({ allow: false, what, quiet });

function decideAuth({ method, path, url, phase, what }) {
  if (method !== 'POST') return block(what);
  const grant = new URL(url).searchParams.get('grant_type');
  if (path === '/auth/v1/token' && grant === 'refresh_token') return allow(`${what} [refresh]`);
  const signingIn =
    path === '/auth/v1/token' || /^\/auth\/v1\/factors\/[^/]+\/(challenge|verify)$/.test(path);
  return phase === 'login' && signingIn ? allow(what) : block(what);
}

function decideSupabase({ method, path, url, phase }) {
  const what = `${method} ${path}`;
  if (path.startsWith('/functions/v1/')) return block(what);
  if (path.startsWith('/auth/v1/') && !READS.has(method)) {
    return decideAuth({ method, path, url, phase, what });
  }
  if (READS.has(method)) return allow(what);
  if (method === 'POST' && path.startsWith('/rest/v1/rpc/')) {
    const fn = path.slice('/rest/v1/rpc/'.length);
    return READ_RPCS.has(fn) ? allow(what) : block(what);
  }
  if (method === 'POST' && STORAGE_READ.test(path)) return allow(what);
  return block(what);
}

const isSupabasePath = (path) => /^\/(rest|auth|storage|functions|realtime)\/v1\//.test(path);

/**
 * Decides one request. `appOrigin` is the Vigiliner address. Returns `{ allow, what, quiet }`,
 * where `what` is the method and path only (never a body, a query or any data).
 */
export function decideVigiliner({ method, url, phase, appOrigin }) {
  const { origin, pathname: path, hostname } = new URL(url);
  if (origin === appOrigin) {
    if (READS.has(method)) return allow(`${method} ${path}`);
    return block(
      `${method} ${path}`,
      QUIET_APP_ROUTES.some((route) => route.test(path)),
    );
  }
  if (isSupabasePath(path)) return decideSupabase({ method, path, url, phase });
  if (READS.has(method)) return allow(`${method} ${origin}`);
  if (hostname === 'maps.googleapis.com' && path.startsWith(GOOGLE_MAPS_READ)) {
    return allow(`${method} ${origin} [mapa]`);
  }
  // Third-party telemetry (maps, fonts…): not ours to send, and not a change to Vigiliner.
  return block(`${method} ${origin}`, true);
}

/**
 * Proves the guard works before any real capture, with two requests that could not change
 * anything even if they arrived (an edit of a unit that does not exist, a command with no unit),
 * and checks that neither left the browser.
 */
export async function selfTestVigiliner(page, guard, supabaseOrigin) {
  const outcome = await page.evaluate(async (supabase) => {
    const attempt = async (url, init) => {
      try {
        await fetch(url, init);
        return 'llegó';
      } catch {
        return 'cortado';
      }
    };
    const json = { 'Content-Type': 'application/json' };
    return [
      await attempt(`${supabase}/rest/v1/units?id=eq.00000000-0000-0000-0000-000000000000`, {
        method: 'PATCH',
        headers: json,
        body: '{}',
      }),
      await attempt('/api/commands/send', { method: 'POST', headers: json, body: '{}' }),
    ];
  }, supabaseOrigin);
  const caught =
    guard.blocked.includes('PATCH /rest/v1/units') &&
    guard.blocked.includes('POST /api/commands/send');
  guard.clearBlocked();
  if (outcome.some((result) => result !== 'cortado') || !caught) {
    throw new Error('El guard NO bloqueó las escrituras de prueba. Se detiene la corrida.');
  }
}
