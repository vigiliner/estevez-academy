// Tests of the Vigiliner write guard. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decideVigiliner } from './guard.mjs';

const APP = 'https://vigiliner.example';
const SUPABASE = 'https://abc.supabase.co';
const ask = (method, url, phase = 'locked') =>
  decideVigiliner({ method, url, phase, appOrigin: APP });

test('lets pages, data reads and files through', () => {
  for (const url of [
    `${APP}/super/units`,
    `${APP}/assets/index.js`,
    `${SUPABASE}/rest/v1/units?select=*`,
    `${SUPABASE}/rest/v1/rpc/get_unit_km?unit_id=1`,
    `${SUPABASE}/storage/v1/object/public/logos/a.png`,
    `${SUPABASE}/auth/v1/user`,
    'https://maps.googleapis.com/maps/api/js?key=x',
  ]) {
    assert.equal(ask('GET', url).allow, true, url);
  }
  assert.equal(ask('HEAD', `${SUPABASE}/rest/v1/units?select=id`).allow, true);
});

test('allows only the read-only database functions', () => {
  for (const fn of ['taller_dashboard', 'get_fuel_summary', 'get_unit_logbook', 'has_role']) {
    assert.equal(ask('POST', `${SUPABASE}/rest/v1/rpc/${fn}`).allow, true, fn);
  }
  for (const fn of [
    'admin_set_user_role',
    'assign_gps_to_unit',
    'set_unit_odometer',
    'save_access_profile',
    'next_folio',
    'preview_odometer_readings',
    'convert_report_to_work_order',
    'unknown_function',
  ]) {
    assert.equal(ask('POST', `${SUPABASE}/rest/v1/rpc/${fn}`).allow, false, fn);
    assert.equal(ask('POST', `${SUPABASE}/rest/v1/rpc/${fn}`, 'login').allow, false, fn);
  }
});

test('blocks every table write, in any phase', () => {
  for (const method of ['POST', 'PATCH', 'PUT', 'DELETE']) {
    for (const phase of ['login', 'locked']) {
      const verdict = ask(method, `${SUPABASE}/rest/v1/units?id=eq.1`, phase);
      assert.equal(verdict.allow, false, `${method} ${phase}`);
      assert.equal(verdict.quiet, false, `${method} ${phase} must fail the capture`);
    }
  }
});

test('blocks every Edge Function and file change', () => {
  for (const fn of [
    'admin-invite-user',
    'admin-delete-user',
    'erp-sync-all',
    'unit-speed-report',
  ]) {
    assert.equal(ask('POST', `${SUPABASE}/functions/v1/${fn}`).allow, false, fn);
    assert.equal(ask('GET', `${SUPABASE}/functions/v1/${fn}`).allow, false, fn);
  }
  assert.equal(ask('POST', `${SUPABASE}/storage/v1/object/photos/a.jpg`).allow, false);
  assert.equal(ask('DELETE', `${SUPABASE}/storage/v1/object/photos`).allow, false);
  assert.equal(ask('POST', `${SUPABASE}/storage/v1/object/sign/photos/a.jpg`).allow, true);
});

test('never lets a remote command out, and the automatic sweep is blocked quietly', () => {
  for (const phase of ['login', 'locked']) {
    const send = ask('POST', `${APP}/api/commands/send`, phase);
    assert.equal(send.allow, false);
    assert.equal(send.quiet, false);
  }
  const sweep = ask('POST', `${APP}/api/commands/sweep`);
  assert.deepEqual([sweep.allow, sweep.quiet], [false, true]);
  const statistics = ask('POST', `${APP}/cdn-cgi/rum`);
  assert.deepEqual([statistics.allow, statistics.quiet], [false, true]);
  assert.equal(ask('POST', `${APP}/api/users/resend-invite`).allow, false);
  assert.equal(ask('POST', `${APP}/api/public/unit-reports`).allow, false);
});

test('sign-in only while logging in; afterwards only the session refresh', () => {
  const token = (grant) => `${SUPABASE}/auth/v1/token?grant_type=${grant}`;
  assert.equal(ask('POST', token('password'), 'login').allow, true);
  assert.equal(ask('POST', `${SUPABASE}/auth/v1/factors/f1/verify`, 'login').allow, true);
  assert.equal(ask('POST', token('password')).allow, false);
  assert.equal(ask('POST', `${SUPABASE}/auth/v1/factors/f1/verify`).allow, false);
  assert.equal(ask('POST', token('refresh_token')).allow, true);
  for (const path of [
    '/auth/v1/logout',
    '/auth/v1/signup',
    '/auth/v1/recover',
    '/auth/v1/invite',
  ]) {
    assert.equal(ask('POST', `${SUPABASE}${path}`, 'login').allow, false, path);
  }
  assert.equal(ask('PUT', `${SUPABASE}/auth/v1/user`, 'login').allow, false);
});

test('Google Maps may ask what to draw; other third-party posts are dropped quietly', () => {
  const maps =
    'https://maps.googleapis.com/$rpc/google.internal.maps.mapsjs.v1.MapsJsInternalService/GetViewportInfo';
  assert.equal(ask('POST', maps).allow, true);
  const telemetry = ask('POST', 'https://www.google-analytics.com/g/collect');
  assert.deepEqual([telemetry.allow, telemetry.quiet], [false, true]);
});

test('the log line never carries the query string', () => {
  const verdict = ask('GET', `${SUPABASE}/rest/v1/drivers?full_name=eq.Ana`);
  assert.equal(verdict.what, 'GET /rest/v1/drivers');
});
