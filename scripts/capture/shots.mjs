// The screenshots of the manuals, as data: where to go in Odoo, what to wait for, what to crop and
// where to save it. One entry per capture of the list in the content plan (§4).
//
//   id       unique key, used with `--only`.
//   out      path inside public/ WITHOUT extension; the runner writes `<out>.webp` (1x) and
//            `<out>@2x.webp` (2x).
//   url      Odoo path to open (relative to the Odoo origin).
//   waitFor  CSS selector that must be visible before capturing.
//   clip     optional CSS selector to crop to (default: the whole 1440×900 viewport).
//   money    true to also blank amounts with `$` (contracts, payroll).
//
// Rule: a capture never clicks a button that saves, sends, approves or deletes. Opening a dialog
// or typing in a field (which only computes a preview) is fine; the write guard blocks the rest.

const MY_TIME = '/odoo/action-hr_holidays.hr_leave_action_my';
/** An employee with vacation periods, as example for the profile tabs (found inside the browser). */
const EXAMPLE_EMPLOYEE = {
  model: 'hr.employee',
  domain: [
    ['vacation_period_ids', '!=', false],
    ['user_id', '!=', false],
  ],
};
const tab = (name) => ({ click: `.nav-link:has-text("${name}")` });

/**
 * Exploration of the screens (only with `--explore`, saved as drafts outside the repo): a masked
 * preview plus the exact labels of each screen, to write the manual with the names users see.
 */
export const EXPLORE = [
  { id: 'x-overview', url: '/odoo/action-472', waitFor: '.o_action_manager .o_content' },
  { id: 'x-management', url: '/odoo/action-455', waitFor: '.o_action_manager .o_content' },
  { id: 'x-report-employee', url: '/odoo/action-457', waitFor: '.o_action_manager .o_content' },
  { id: 'x-emp-form', url: '/odoo/employees/:id', find: EXAMPLE_EMPLOYEE, waitFor: '.o_form_view' },
  {
    id: 'x-emp-vacaciones',
    url: '/odoo/employees/:id',
    find: EXAMPLE_EMPLOYEE,
    waitFor: '.o_form_view',
    actions: [tab('Vacaciones')],
  },
  {
    id: 'x-emp-permisos',
    url: '/odoo/employees/:id',
    find: EXAMPLE_EMPLOYEE,
    waitFor: '.o_form_view',
    actions: [tab('Permisos')],
  },
  {
    id: 'x-emp-incapacidades',
    url: '/odoo/employees/:id',
    find: EXAMPLE_EMPLOYEE,
    waitFor: '.o_form_view',
    actions: [tab('Incapacidades')],
  },
  {
    id: 'x-leave-validate1',
    url: '/odoo/action-455/:id',
    find: { model: 'hr.leave', domain: [['state', '=', 'validate1']] },
    waitFor: '.o_form_view',
  },
  {
    id: 'x-leave-validate',
    url: '/odoo/action-455/:id',
    find: {
      model: 'hr.leave',
      domain: [
        ['state', '=', 'validate'],
        ['system_ref', '=', false],
      ],
    },
    waitFor: '.o_form_view',
  },
  {
    id: 'x-incapacity',
    url: '/odoo/hr.incapacity/:id',
    find: { model: 'hr.incapacity', domain: [['state', '=', 'confirm']] },
    waitFor: '.o_form_view',
  },
];

// ---------------------------------------------------------------------------------------------
// Tiempo personal (pilot). Rules for these selectors: NEVER pick a button by a loose text that
// could also match an action button ("Periodos" once matched "Recalcular periodos"); only exact
// structure, or texts that exist on a single harmless button. The write guard is the safety net.
// ---------------------------------------------------------------------------------------------
const TP = 'products/odoo/tiempo-personal';
const CONTENT = '.o_action_manager';
const MODAL = '.modal-content';
/** An employee with ~3 years, approver and vacation periods; plan B: any with periods. */
const TP_EMPLOYEE = [
  {
    model: 'hr.employee',
    domain: [
      ['leave_manager_id', '!=', false],
      ['vacation_period_ids', '!=', false],
      ['employment_start_date', '>', '2021-06-01'],
      ['employment_start_date', '<', '2023-10-01'],
    ],
  },
  {
    model: 'hr.employee',
    domain: [
      ['leave_manager_id', '!=', false],
      ['vacation_period_ids', '!=', false],
    ],
  },
  { model: 'hr.employee', domain: [['vacation_period_ids', '!=', false]] },
];
const employeeTab = (name, more = {}) => ({
  viewport: { width: 1440, height: 1300 },
  url: '/odoo/employees/:id',
  find: TP_EMPLOYEE,
  waitFor: '.o_form_view',
  ...more,
  actions: [tab(name), { scroll: '.o_notebook' }, ...(more.actions ?? [])],
});
const section = (title) => `.o_vac_section:has(h3:has-text("${title}"))`;

// Captured on 2026-12-03 BEFORE the production rule (only menus, tabs and URLs) and kept, because
// they were taken read-only and verified: the request dialogs (empleado/03, 04, 04b, 05) and the
// company-wide calendar (rh/06). To retake them, use Laboratorio or a test user — never clicks on
// buttons in production.
// Captured on 2026-12-03 BEFORE the production rule (only menus, tabs and URLs) and kept, because
// they were taken read-only and verified: the request dialogs (empleado/03, 04, 04b, 05) and the
// company-wide calendar (rh/06). To retake them, use Laboratorio or a test user — never clicks on
// buttons in production.
export const SHOTS = [
  {
    id: 'tp-empleado-01',
    out: `${TP}/empleado/01-mi-tiempo-personal`,
    url: MY_TIME,
    waitFor: '.o_action_manager .o_content',
    clip: CONTENT,
  },
  {
    id: 'tp-empleado-02',
    out: `${TP}/empleado/02-vacaciones-resumen`,
    ...employeeTab('Vacaciones', { clip: '.o_vac_summary' }),
  },
  {
    id: 'tp-empleado-02b',
    out: `${TP}/empleado/02b-vacaciones-periodos`,
    ...employeeTab('Vacaciones', { clip: section('Periodos') }),
  },
  {
    id: 'tp-empleado-02c',
    out: `${TP}/empleado/02c-vacaciones-calendario`,
    ...employeeTab('Vacaciones', { clip: section('Calendario') }),
  },
  {
    id: 'tp-empleado-02d',
    out: `${TP}/empleado/02d-vacaciones-solicitudes`,
    ...employeeTab('Vacaciones', { clip: section('Solicitudes') }),
  },
  {
    id: 'tp-jefe-02',
    out: `${TP}/jefe/02-solicitud-por-aprobar`,
    url: '/odoo/action-455/:id',
    find: {
      model: 'hr.leave',
      domain: [
        ['state', '=', 'confirm'],
        ['system_ref', '=', false],
      ],
    },
    waitFor: '.o_form_view',
    clip: CONTENT,
  },
  {
    id: 'tp-rh-01',
    out: `${TP}/rh/01-gestion-esperandome`,
    url: '/odoo/action-455',
    waitFor: '.o_list_view',
    clip: CONTENT,
  },
  {
    id: 'tp-rh-05',
    out: `${TP}/rh/05-incapacidad-por-validar`,
    url: '/odoo/hr.incapacity/:id',
    find: { model: 'hr.incapacity', domain: [['state', '=', 'confirm']] },
    waitFor: '.o_form_view',
    clip: CONTENT,
  },
  {
    id: 'tp-rh-06b',
    out: `${TP}/rh/06b-reporte-por-empleado`,
    url: '/odoo/action-457',
    waitFor: '.o_list_view',
    clip: CONTENT,
  },
  {
    id: 'tp-admin-07',
    out: `${TP}/admin/07-tipos-de-ausencia`,
    url: '/odoo/action-458',
    waitFor: '.o_list_view',
    clip: CONTENT,
  },
  {
    id: 'tp-admin-07b',
    out: `${TP}/admin/07b-tipo-paternidad`,
    url: '/odoo/action-458/20',
    waitFor: '.o_form_view',
    clip: '.o_form_sheet',
  },
  {
    id: 'tp-admin-07c',
    out: `${TP}/admin/07c-tipo-vacaciones`,
    url: '/odoo/action-458/9',
    waitFor: '.o_form_view',
    clip: '.o_form_sheet',
  },
  {
    id: 'tp-admin-08',
    out: `${TP}/admin/08-dias-festivos`,
    url: '/odoo/action-449',
    waitFor: '.o_action_manager .o_content',
    clip: CONTENT,
  },
  {
    id: 'tp-admin-08b',
    out: `${TP}/admin/08b-dias-obligatorios`,
    url: '/odoo/action-464',
    waitFor: '.o_action_manager .o_content',
    clip: CONTENT,
  },
  {
    id: 'tp-admin-09',
    out: `${TP}/admin/09-incidencias-system`,
    url: '/odoo/action-1830',
    waitFor: '.o_list_view',
    clip: CONTENT,
  },
  {
    id: 'tp-rh-10',
    out: `${TP}/rh/10-solicitud-de-system`,
    url: '/odoo/action-455/:id',
    find: {
      model: 'hr.leave',
      domain: [
        ['system_ref', '!=', false],
        ['state', '=', 'confirm'],
      ],
    },
    waitFor: '.o_form_view',
    clip: CONTENT,
  },
];
