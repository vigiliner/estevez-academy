// Write guard for the screenshot runs against PRODUCTION Odoo. Mandatory and with no switch to turn
// it off: every request the browser sends goes through `route()` below, and anything that could
// change data is aborted before it leaves the machine, so Odoo never receives it.
//
// Rules, by phase:
//  - "login": the person types their own user and password. Non-data requests are allowed so the
//    login form works; Odoo's data endpoints (/web/dataset/*) already follow the read-only rules.
//  - "locked" (from the moment the session is open): GET requests pass (pages, assets, images).
//    POST requests pass only if they are reads: ORM calls whose method is on the read list, and a
//    short list of web-client routes that only load data. Everything else is aborted and logged,
//    and the run is marked as failed.

/** ORM methods that only read. */
const READ_METHODS = new Set([
  'web_search_read',
  'web_read',
  'read',
  'search',
  'search_read',
  'search_count',
  'name_search',
  'web_name_search',
  'name_get',
  'get_views',
  'load_views',
  'fields_get',
  'default_get',
  'onchange',
  'web_read_group',
  'read_group',
  'read_progress_bar',
  'search_panel_select_range',
  'search_panel_select_multi_range',
  // Org chart (Odoo 18 hierarchy view): reads managers and subordinates.
  'hierarchy_read',
  'has_access',
  'has_group',
  'check_access_rights',
  'check_access',
]);

/**
 * Custom and core helpers named `get_…` read data for dashboards and panels
 * (`get_time_off_flow_employee`, `get_vacation_panel_data`, `get_unusual_days`…). They pass unless
 * their name hints at a change.
 */
const GETTER = /^get_[a-z0-9_]+$/;
/** Words (between underscores) that reveal a change: `get_or_create_x`, `get_and_set_y`… */
const CHANGE_WORDS = new Set(
  'create write unlink delete save set post send generate action review cancel approve validate refuse confirm toggle update import reset mark archive assign sync'.split(
    ' ',
  ),
);
const soundsLikeAChange = (name) => name.split('_').some((word) => CHANGE_WORDS.has(word));

/** Web-client routes (POST) that only load data. */
const READ_ROUTES = [
  /^\/web\/action\/load$/,
  /^\/web\/session\/get_session_info$/,
  /^\/web\/webclient\/(version_info|translations|load_menus)/,
  /^\/mail\/(data|action)$/,
  /^\/mail\/thread\/(data|messages)$/,
  /^\/mail\/inbox\/messages$/,
  /^\/websocket\/peek_notifications$/,
  // The HTML editor of the forms asks for the video-call servers list when it loads.
  /^\/html_editor\/get_ice_servers$/,
  // Attendance clock in the top bar: only asks whether the user is checked in.
  /^\/hr_attendance\/attendance_user_data$/,
];

export function isReadMethod(method) {
  if (READ_METHODS.has(method)) return true;
  return GETTER.test(method) && !soundsLikeAChange(method.slice(4));
}

/**
 * Decides one request. Returns `{ allow: boolean, what: string }`, where `what` describes the
 * request for the log (path and ORM method only — never the body or any data).
 */
export function decide({ method, url, postData, phase }) {
  const path = new URL(url).pathname;
  const isData = path.startsWith('/web/dataset/');

  // While logging in, the login form (and 2FA) may post; data calls follow the same read-only rules.
  if (phase === 'login' && !isData) {
    return { allow: true, what: `${method} ${path}` };
  }
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') {
    return { allow: true, what: `${method} ${path}` };
  }
  if (path.startsWith('/web/dataset/call_kw')) {
    let orm = '';
    try {
      const body = JSON.parse(postData ?? '{}');
      orm = `${body.params?.model}.${body.params?.method}`;
      return { allow: isReadMethod(body.params?.method ?? ''), what: `${method} ${path} [${orm}]` };
    } catch {
      return { allow: false, what: `${method} ${path} [cuerpo ilegible]` };
    }
  }
  return { allow: READ_ROUTES.some((route) => route.test(path)), what: `${method} ${path}` };
}

/**
 * Installs a guard on a Playwright browser context, before any page is opened. `decide` gets
 * `{ method, url, postData, phase }` for every request and returns `{ allow, what, quiet? }`.
 * A `quiet` block is still aborted and logged, but it does not fail the capture: it is a request
 * the screen sends on its own when it opens (never one we asked for), and it never leaves.
 */
export async function guardContext(context, { decide: decideRequest, log }) {
  const state = { phase: 'login', blocked: [], quiet: 0, allowed: 0 };

  await context.route('**/*', async (route) => {
    const request = route.request();
    const url = request.url();
    if (url.startsWith('data:') || url.startsWith('blob:')) return route.continue();

    const verdict = decideRequest({
      method: request.method(),
      url,
      postData: request.postData(),
      phase: state.phase,
    });

    if (verdict.allow) {
      state.allowed++;
      if (state.phase === 'locked' && request.method() !== 'GET')
        log(`  permitido  ${verdict.what}`);
      return route.continue();
    }
    if (verdict.quiet) {
      state.quiet++;
      log(`  BLOQUEADO (lo pide la pantalla sola, no se envía)  ${verdict.what}`);
    } else {
      state.blocked.push(verdict.what);
      log(`  BLOQUEADO  ${verdict.what}`);
    }
    return route.abort('blockedbyclient');
  });

  return {
    lock() {
      state.phase = 'locked';
      log('Guard: sesión abierta, modo solo lectura activo.');
    },
    get blocked() {
      return [...state.blocked];
    },
    /** Forgets blocks provoked on purpose (the self-test). */
    clearBlocked() {
      state.blocked.length = 0;
    },
  };
}

/**
 * The Odoo guard. Only requests to `odooOrigin` are inspected; other origins (fonts, CDNs) are
 * aborted when they are not GET.
 */
export async function installGuard(context, { odooOrigin, log }) {
  return guardContext(context, {
    log,
    decide: (request) =>
      new URL(request.url).origin === odooOrigin
        ? decide(request)
        : {
            allow: request.method === 'GET',
            what: `${request.method} ${new URL(request.url).origin}`,
          },
  });
}

/**
 * Proves the guard works before any real capture: asks for a `write` with NO record ids (it could
 * not change anything even if it reached Odoo) and checks that it never left the browser.
 */
export async function selfTest(page, guard) {
  const outcome = await page.evaluate(async () => {
    try {
      await fetch('/web/dataset/call_kw/res.partner/write', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'call',
          params: { model: 'res.partner', method: 'write', args: [[], {}], kwargs: {} },
        }),
      });
      return 'llegó';
    } catch {
      return 'cortado';
    }
  });
  const caught = guard.blocked.some((what) => what.includes('res.partner.write'));
  guard.clearBlocked();
  if (outcome !== 'cortado' || !caught) {
    throw new Error('El guard NO bloqueó el write de prueba. Se detiene la corrida.');
  }
}
