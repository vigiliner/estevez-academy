// Tests of the write guard rules. Run: npm run test:capture
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decide, isReadMethod } from './guard.mjs';

const ODOO = 'https://odoo.example';
const call = (model, method, phase = 'locked') =>
  decide({
    method: 'POST',
    url: `${ODOO}/web/dataset/call_kw/${model}/${method}`,
    postData: JSON.stringify({ params: { model, method, args: [], kwargs: {} } }),
    phase,
  });

test('lets reads through', () => {
  for (const method of [
    'web_search_read',
    'web_read',
    'onchange',
    'get_views',
    'web_read_group',
    'search_panel_select_range',
  ]) {
    assert.equal(call('hr.leave', method).allow, true, method);
  }
  assert.equal(call('hr.employee', 'get_time_off_flow_employee').allow, true);
  assert.equal(call('hr.employee', 'get_vacation_panel_data').allow, true);
  assert.equal(call('hr.employee', 'get_vacation_request_preview').allow, true);
});

test('blocks every write, button and action', () => {
  for (const [model, method] of [
    ['res.partner', 'write'],
    ['hr.leave', 'create'],
    ['hr.leave', 'web_save'],
    ['hr.leave', 'unlink'],
    ['hr.leave', 'action_approve'],
    ['hr.leave', 'action_cancel'],
    ['hr.employee', 'create_vacation_request'],
    ['hr.employee', 'generate_vacation_periods'],
    ['hr.employee', 'review_incapacity'],
    ['hr.employee', 'get_or_create_thing'],
    ['mail.thread', 'message_post'],
  ]) {
    assert.equal(call(model, method).allow, false, `${model}.${method}`);
    assert.equal(call(model, method, 'login').allow, false, `${model}.${method} (login)`);
  }
  assert.equal(isReadMethod('get_settings_and_set_defaults'), false);
});

test('blocks buttons, server actions and unknown posts', () => {
  for (const path of [
    '/web/dataset/call_button',
    '/web/action/run',
    '/discuss/channel/mark_as_read',
  ]) {
    assert.equal(
      decide({ method: 'POST', url: `${ODOO}${path}`, postData: '{}', phase: 'locked' }).allow,
      false,
      path,
    );
  }
});

test('allows pages, assets and the login form', () => {
  assert.equal(
    decide({ method: 'GET', url: `${ODOO}/odoo/action-x`, phase: 'locked' }).allow,
    true,
  );
  assert.equal(
    decide({ method: 'POST', url: `${ODOO}/web/login`, postData: '', phase: 'login' }).allow,
    true,
  );
  assert.equal(
    decide({ method: 'POST', url: `${ODOO}/web/login`, postData: '', phase: 'locked' }).allow,
    false,
  );
});

test('allows the attendance clock read but not a check-in', () => {
  const post = (path) =>
    decide({ method: 'POST', url: `${ODOO}${path}`, postData: '{}', phase: 'locked' }).allow;
  assert.equal(post('/hr_attendance/attendance_user_data'), true);
  assert.equal(post('/hr_attendance/systray_check_in_out'), false);
});

test('an unreadable body is blocked', () => {
  const verdict = decide({
    method: 'POST',
    url: `${ODOO}/web/dataset/call_kw/x/y`,
    postData: 'no-json',
    phase: 'locked',
  });
  assert.equal(verdict.allow, false);
});
