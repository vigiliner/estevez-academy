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
// Rule (production, 2026-12-03): only menus, tabs and URLs. The runner refuses any click that is not
// on a form tab and any typing; the write guard is the safety net, not the permission.

const MY_TIME = '/odoo/action-hr_holidays.hr_leave_action_my';
const tab = (name) => ({ click: `.nav-link:has-text("${name}")` });

// ---------------------------------------------------------------------------------------------
// Empleados con Contratos (Etapa 2). Menu actions read from production (ir.ui.menu, read-only).
// ---------------------------------------------------------------------------------------------
const ACT = {
  dashboard: '/odoo/action-1423',
  employees: '/odoo/action-244',
  directory: '/odoo/action-242',
  contracts: '/odoo/action-445',
  directions: '/odoo/action-566',
  areas: '/odoo/action-247',
  departments: '/odoo/action-567',
  jobs: '/odoo/action-1143',
  orgChart: '/odoo/action-252',
  report: '/odoo/action-1599',
  registros: '/odoo/action-1792',
};
const isoDay = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
/** An active employee with a running contract, a direct boss and a job: the typical profile. */
const EMP = [
  {
    model: 'hr.employee',
    domain: [
      ['contract_id.state', '=', 'open'],
      ['parent_id', '!=', false],
      ['job_id', '!=', false],
      ['direction_id', '!=', false],
    ],
  },
  { model: 'hr.employee', domain: [['contract_id.state', '=', 'open']] },
];
const empTab = (id, name, more = {}) => ({
  id,
  url: '/odoo/employees/:id',
  find: EMP,
  waitFor: '.o_form_view',
  viewport: { width: 1440, height: 1300 },
  ...more,
  actions: [tab(name), { scroll: '.o_notebook' }],
});
const CONTRACT = {
  soon: {
    model: 'hr.contract',
    domain: [
      ['state', '=', 'open'],
      ['date_end', '>=', isoDay(0)],
      ['date_end', '<=', isoDay(15)],
      ['employee_id.active', '=', true],
    ],
  },
  running: {
    model: 'hr.contract',
    domain: [
      ['state', '=', 'open'],
      ['date_end', '>', isoDay(30)],
      ['employee_id.active', '=', true],
    ],
  },
  expired: {
    model: 'hr.contract',
    domain: [
      ['state', '=', 'close'],
      ['employee_id.active', '=', true],
    ],
  },
  final: {
    model: 'hr.contract',
    domain: [
      ['name', '=', 'Contrato Final'],
      ['state', '=', 'open'],
      ['contract_duration', '=', 'indefinite'],
      ['work_location', 'not ilike', '46'],
      // A common job: a unique one (Director, Gerente…) would point at a real person.
      ['job_id.name', 'not ilike', 'Director'],
      ['job_id.name', 'not ilike', 'Gerente'],
      ['job_id.name', 'not ilike', 'Coordinador'],
      ['job_id.name', 'not ilike', 'CEO'],
      ['job_id.no_of_employee', '>', 2],
    ],
  },
  signed: {
    model: 'hr.contract',
    domain: [
      ['document_file', '!=', false],
      ['state', '=', 'open'],
    ],
  },
  cancelled: {
    model: 'hr.contract',
    domain: [
      ['state', '=', 'cancel'],
      ['name', '!=', 'Contrato Final'],
      ['contract_type_id', '!=', false],
      ['work_location', 'not ilike', '46'],
    ],
  },
};
/**
 * Every example is someone with a common job (more than 2 people in it): with a unique job
 * (Director, a one-person role…) the screenshot would point at a real person even with a
 * fictitious name.
 */
const COMMON_JOB = ['job_id.no_of_employee', '>', 2];
for (const query of Object.values(CONTRACT)) query.domain.push(COMMON_JOB);
EMP.forEach((query) => query.domain.push(COMMON_JOB));

const contract = (id, find, more = {}) => ({
  id,
  url: '/odoo/action-445/:id',
  find,
  waitFor: '.o_form_view',
  money: true,
  ...more,
});

/**
 * Exploration of the screens (only with `--explore`, saved as drafts outside the repo): a masked
 * preview plus the exact labels of each screen, to write the manual with the names users see.
 */
/** Exploration of Empleados (Etapa 2, done). */
export const EXPLORE_EMPLEADOS = [
  {
    id: 'e-dashboard',
    url: ACT.dashboard,
    waitFor: '.o_action_manager .o_action',
    viewport: { width: 1440, height: 1800 },
    actions: [{ wait: 4000 }],
  },
  { id: 'e-employees', url: ACT.employees, waitFor: '.o_action_manager .o_content' },
  { id: 'e-employees-list', url: `${ACT.employees}?view_type=list`, waitFor: '.o_list_view' },
  { id: 'e-directory', url: ACT.directory, waitFor: '.o_action_manager .o_content' },
  {
    id: 'e-form',
    url: '/odoo/employees/:id',
    find: EMP,
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1300 },
  },
  empTab('e-tab-laboral', 'Información Laboral'),
  empTab('e-tab-personal', 'Información Personal'),
  empTab('e-tab-actas', 'Actas Administrativas', {
    find: [{ model: 'hr.employee', domain: [['memorandum_ids', '!=', false]] }, ...EMP],
  }),
  empTab('e-tab-cursos', 'Cursos'),
  empTab('e-tab-asistencia', 'Asistencia'),
  empTab('e-tab-ajustes', 'Ajustes'),
  {
    id: 'e-baja',
    url: '/odoo/employees/:id',
    find: { model: 'hr.employee', domain: [['active', '=', false]] },
    waitFor: '.o_form_view',
  },
  { id: 'e-contracts', url: ACT.contracts, waitFor: '.o_list_view', money: true },
  contract('e-contract-soon', [CONTRACT.soon, CONTRACT.running]),
  contract('e-contract-running', CONTRACT.running),
  contract('e-contract-expired', CONTRACT.expired),
  contract('e-contract-final', CONTRACT.final),
  contract('e-contract-signed', CONTRACT.signed),
  contract('e-contract-cancelled', CONTRACT.cancelled),
  contract('e-contract-convenio', CONTRACT.cancelled, { actions: [tab('Convenio de salida')] }),
  contract('e-contract-finiquito', CONTRACT.cancelled, {
    actions: [tab('Comprobantes de finiquito')],
  }),
  { id: 'e-directions', url: ACT.directions, waitFor: '.o_action_manager .o_content' },
  { id: 'e-areas', url: ACT.areas, waitFor: '.o_action_manager .o_content' },
  { id: 'e-departments', url: ACT.departments, waitFor: '.o_action_manager .o_content' },
  { id: 'e-jobs', url: ACT.jobs, waitFor: '.o_action_manager .o_content' },
  {
    id: 'e-orgchart',
    url: ACT.orgChart,
    waitFor: '.o_action_manager .o_action',
    actions: [{ wait: 2500 }],
  },
  {
    id: 'e-acta',
    url: '/odoo/hr.memorandum/:id',
    find: { model: 'hr.memorandum', domain: [] },
    waitFor: '.o_form_view',
  },
  { id: 'e-altas', url: '/odoo/altas', waitFor: '.o_action_manager .o_content' },
  { id: 'e-bajas', url: '/odoo/bajas', waitFor: '.o_action_manager .o_content' },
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

// ---------------------------------------------------------------------------------------------
// Empleados con Contratos (Etapa 2): final captures. RH sees all of these; the example records are
// found inside the browser (only ids), and every personal field is replaced (FIELD_FAKES).
// ---------------------------------------------------------------------------------------------
const EM = 'products/odoo/empleados';
const empForm = (id, out, more = {}) => ({
  id,
  out: `${EM}/${out}`,
  url: '/odoo/employees/:id',
  find: EMP,
  waitFor: '.o_form_view',
  ...more,
});
const notebookTab = (id, out, name, more = {}) =>
  empForm(id, out, {
    viewport: { width: 1440, height: 1400 },
    clip: '.o_notebook',
    ...more,
    actions: [tab(name), { scroll: '.o_notebook' }],
  });
const contractShot = (id, out, find, more = {}) => ({
  id,
  out: `${EM}/${out}`,
  url: '/odoo/action-445/:id',
  find,
  waitFor: '.o_form_view',
  money: true,
  viewport: { width: 1440, height: 1000 },
  clip: CONTENT,
  ...more,
});
const listShot = (id, out, url, more = {}) => ({
  id,
  out: `${EM}/${out}`,
  url,
  waitFor: '.o_action_manager .o_content',
  clip: CONTENT,
  ...more,
});

SHOTS.push(
  {
    ...listShot('em-tablero', 'rh/01-tablero', ACT.dashboard, {
      fakeData: 'get_dashboard_data',
      waitFor: '.o_action_manager .o_action',
      viewport: { width: 1440, height: 1800 },
      actions: [{ wait: 4000 }],
    }),
  },
  listShot('em-lista', 'rh/02-lista-empleados', `${ACT.employees}?view_type=list`),
  empForm('em-ficha', 'rh/03-ficha', { clip: CONTENT }),
  notebookTab('em-laboral', 'rh/04-informacion-laboral', 'Información Laboral'),
  notebookTab('em-personal', 'rh/05-informacion-personal', 'Información Personal', {
    viewport: { width: 1440, height: 2100 },
  }),
  notebookTab('em-actas', 'rh/06-actas', 'Actas Administrativas', {
    find: [{ model: 'hr.employee', domain: [['memorandum_ids', '!=', false]] }, ...EMP],
  }),
  notebookTab('em-ajustes', 'rh/07-ajustes', 'Ajustes'),
  empForm('em-baja', 'rh/08-empleado-de-baja', {
    find: { model: 'hr.employee', domain: [['active', '=', false]] },
    clip: CONTENT,
  }),
  listShot('em-bajas', 'rh/09-lista-bajas', '/odoo/bajas'),
  listShot('em-contratos', 'contratos/01-lista-contratos', ACT.contracts, { money: true }),
  contractShot('em-c-por-vencer', 'contratos/02-por-vencer', [CONTRACT.soon, CONTRACT.running]),
  contractShot('em-c-vencido', 'contratos/03-vencido', CONTRACT.expired),
  contractShot('em-c-final', 'contratos/04-contrato-final', CONTRACT.final),
  contractShot('em-c-cancelado', 'contratos/05-cancelado', CONTRACT.cancelled),
  contractShot('em-c-firmado', 'contratos/06-contrato-firmado', CONTRACT.signed, {
    viewport: { width: 1440, height: 1060 },
  }),
  contractShot(
    'em-c-convenio',
    'contratos/07-convenio-de-salida',
    [
      {
        model: 'hr.contract',
        domain: [
          ['exit_agreement_attachment_ids', '!=', false],
          ['work_location', 'not ilike', '46'],
          COMMON_JOB,
        ],
      },
      CONTRACT.cancelled,
    ],
    { viewport: { width: 1440, height: 1060 }, actions: [tab('Convenio de salida')] },
  ),
  contractShot(
    'em-c-finiquito',
    'contratos/08-comprobantes-de-finiquito',
    [
      {
        model: 'hr.contract',
        domain: [
          ['settlement_attachment_ids', '!=', false],
          ['work_location', 'not ilike', '46'],
          COMMON_JOB,
        ],
      },
      CONTRACT.cancelled,
    ],
    { viewport: { width: 1440, height: 1060 }, actions: [tab('Comprobantes de finiquito')] },
  ),
  listShot('em-direcciones', 'organizacion/01-direcciones', ACT.directions),
  listShot('em-areas', 'organizacion/02-areas', ACT.areas),
  listShot('em-departamentos', 'organizacion/03-departamentos', ACT.departments),
  listShot('em-puestos', 'organizacion/04-puestos', ACT.jobs),
);

// ---------------------------------------------------------------------------------------------
// Reclutamiento (Etapa 3). Menu actions read from production (ir.ui.menu, read-only).
// ---------------------------------------------------------------------------------------------
const REC = {
  dashboard: '/odoo/action-1337',
  requisitions: '/odoo/action-1141',
  byJob: '/odoo/action-379',
  applications: '/odoo/action-366',
  candidates: '/odoo/action-356',
  analysis: '/odoo/action-368',
  general: '/odoo/action-1329',
  offered: '/odoo/action-1336',
};
const requisition = (state, more = []) => ({
  model: 'hr.requisition',
  domain: [['state', '=', state], ...more],
});
/** Refused applications are archived: they count as examples too. */
const ANY_ACTIVE = ['active', 'in', [true, false]];
const applicantIn = (stageId, more = []) => [
  {
    model: 'hr.applicant',
    domain: [['stage_id', '=', stageId], ['job_id.no_of_employee', '>', 2], ...more],
  },
  { model: 'hr.applicant', domain: [['stage_id', '=', stageId], ANY_ACTIVE, ...more] },
];
const applicantForm = (id, find, more = {}) => ({
  id,
  url: '/odoo/action-366/:id',
  find,
  waitFor: '.o_form_view',
  // Expected and proposed salary are on the form.
  money: true,
  viewport: { width: 1440, height: 1300 },
  ...more,
});
/** Health and evaluation tabs: every field is left empty (see mask.mjs, `blank`). */
const PRIVATE_TABS = '.o_notebook .tab-content';

/** Exploration of Reclutamiento (Etapa 3, done). */
export const EXPLORE_RECLUTAMIENTO = [
  {
    id: 'r-dashboard',
    url: REC.dashboard,
    waitFor: '.o_action_manager .o_action',
    viewport: { width: 1440, height: 2600 },
    actions: [{ wait: 4000 }],
    fakeData: 'get_dashboard_data',
  },
  { id: 'r-requisitions', url: REC.requisitions, waitFor: '.o_action_manager .o_content' },
  {
    id: 'r-req-draft',
    url: '/odoo/action-1141/:id',
    find: requisition('draft'),
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1300 },
  },
  {
    id: 'r-req-to-approve',
    url: '/odoo/action-1141/:id',
    find: requisition('to_approve'),
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1300 },
  },
  {
    id: 'r-req-first',
    url: '/odoo/action-1141/:id',
    find: requisition('first_approval'),
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1300 },
  },
  {
    id: 'r-req-approved',
    url: '/odoo/action-1141/:id',
    find: requisition('approved', [['is_published', '=', true]]),
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1300 },
  },
  {
    id: 'r-req-rejected',
    url: '/odoo/action-1141/:id',
    find: requisition('rejected'),
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1300 },
  },
  { id: 'r-by-job', url: REC.byJob, waitFor: '.o_action_manager .o_content' },
  { id: 'r-applications', url: REC.applications, waitFor: '.o_action_manager .o_content' },
  { id: 'r-applications-list', url: `${REC.applications}?view_type=list`, waitFor: '.o_list_view' },
  { id: 'r-candidates', url: REC.candidates, waitFor: '.o_action_manager .o_content' },
  applicantForm('r-app-first', applicantIn(12)),
  applicantForm('r-app-blocked', [
    {
      model: 'hr.applicant',
      domain: [
        ['kanban_state', '=', 'blocked'],
        ['job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  applicantForm('r-app-driving', applicantIn(8), {
    blank: PRIVATE_TABS,
    actions: [tab('Prueba de Manejo'), { scroll: '.o_notebook' }],
  }),
  applicantForm('r-app-medical', applicantIn(9), {
    blank: PRIVATE_TABS,
    actions: [tab('Historia Clínica'), { scroll: '.o_notebook' }],
  }),
  applicantForm('r-app-docs', applicantIn(10)),
  applicantForm('r-app-hired', [
    {
      model: 'hr.applicant',
      domain: [
        ['employee_id', '!=', false],
        ['job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  { id: 'r-analysis', url: REC.analysis, waitFor: '.o_action_manager .o_content' },
  { id: 'r-general', url: REC.general, waitFor: '.o_action_manager .o_content' },
  { id: 'r-offered', url: REC.offered, waitFor: '.o_action_manager .o_content' },
];

// Reclutamiento (Etapa 3): final captures.
const RC = 'products/odoo/reclutamiento';
const recList = (id, out, url, more = {}) => ({
  id,
  out: `${RC}/${out}`,
  url,
  waitFor: '.o_action_manager .o_content',
  clip: CONTENT,
  ...more,
});
const recApplicant = (id, out, find, more = {}) => ({
  ...applicantForm(id, find, { clip: CONTENT, viewport: { width: 1440, height: 900 }, ...more }),
  out: `${RC}/${out}`,
});

SHOTS.push(
  recList('rc-tablero', 'reclutador/01-tablero', REC.dashboard, {
    waitFor: '.o_action_manager .o_action',
    viewport: { width: 1440, height: 2400 },
    actions: [{ wait: 4000 }],
    fakeData: 'get_dashboard_data',
  }),
  recList('rc-requisicion', 'solicitante/01-requisicion-asistente', '/odoo/action-1141/:id', {
    find: requisition('draft'),
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1200 },
  }),
  recList('rc-puestos', 'reclutador/02-puestos', REC.byJob),
  recList('rc-postulaciones', 'reclutador/03-postulaciones-por-etapa', REC.applications),
  recApplicant('rc-postulante', 'reclutador/04-postulante', applicantIn(10)),
  recApplicant('rc-rechazado', 'reclutador/05-postulante-rechazado', applicantIn(12)),
  recApplicant('rc-contratado', 'reclutador/06-contratado-empleado', [
    {
      model: 'hr.applicant',
      domain: [
        ['employee_id', '!=', false],
        ['job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  recApplicant('rc-manejo', 'instructor-manejo/01-prueba-de-manejo', applicantIn(8), {
    viewport: { width: 1440, height: 2300 },
    clip: '.o_notebook',
    blank: PRIVATE_TABS,
    actions: [tab('Prueba de Manejo'), { scroll: '.o_notebook' }],
  }),
  recApplicant('rc-medico', 'doctor/01-historia-clinica', applicantIn(9), {
    viewport: { width: 1440, height: 3600 },
    clip: '.o_notebook',
    blank: PRIVATE_TABS,
    actions: [tab('Historia Clínica General'), { scroll: '.o_notebook' }],
  }),
  recList('rc-candidatos', 'reclutador/07-candidatos', REC.candidates),
  recList('rc-informe', 'reclutador/09-informe-general', REC.general),
);

// ---------------------------------------------------------------------------------------------
// Asistencia (Etapa 4). Menu actions read from production (ir.ui.menu, read-only).
// ---------------------------------------------------------------------------------------------
const ATT = {
  dashboard: '/odoo/action-1572',
  management: '/odoo/action-431',
  guards: '/odoo/action-1849',
  attempts: '/odoo/action-1823',
  report: '/odoo/action-1575',
  payroll: '/odoo/action-1574',
  legal: '/odoo/action-1842',
  settings: '/odoo/action-438',
  mode: '/odoo/action-1834',
  whatsapp: '/odoo/action-1840',
  geofences: '/odoo/action-1801',
  map: '/odoo/action-1802',
  reasons: '/odoo/action-1803',
  tags: '/odoo/action-1804',
  mine: '/odoo/my-attendances',
};
const attendance = (more = []) => [
  {
    model: 'hr.attendance',
    domain: [['employee_id.job_id.no_of_employee', '>', 2], ['check_out', '!=', false], ...more],
  },
];
const attForm = (id, find, more = {}) => ({
  id,
  url: '/odoo/action-431/:id',
  find,
  waitFor: '.o_form_view',
  viewport: { width: 1440, height: 1300 },
  ...more,
});
const page = (id, url, more = {}) => ({
  id,
  url,
  waitFor: '.o_action_manager .o_action',
  actions: [{ wait: 2500 }],
  ...more,
});

export const EXPLORE = [
  page('a-dashboard', ATT.dashboard, {
    viewport: { width: 1440, height: 1300 },
    fakeData: 'get_dashboard_data',
  }),
  page('a-management', ATT.management),
  attForm('a-form-systray', [
    {
      model: 'hr.attendance',
      domain: [
        ['in_mode', 'in', ['systray', 'manual']],
        ['employee_id.job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  attForm('a-form-manual', [{ model: 'hr.attendance', domain: [['in_mode', '=', 'hr_manual']] }]),
  attForm('a-form-auto', [{ model: 'hr.attendance', domain: [['in_mode', '=', 'automatic']] }]),
  attForm('a-form-closed', [
    {
      model: 'hr.attendance',
      domain: [
        ['is_auto_closed', '=', true],
        ['employee_id.job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  page('a-guards', ATT.guards),
  page('a-attempts', ATT.attempts),
  page('a-report', ATT.report, { waitFor: '.modal-content, .o_form_view', clip: '.modal-content' }),
  page('a-payroll', ATT.payroll, {
    waitFor: '.modal-content, .o_form_view',
    clip: '.modal-content',
  }),
  page('a-legal', ATT.legal, { waitFor: '.modal-content, .o_form_view', clip: '.modal-content' }),
  page('a-settings', ATT.settings, { viewport: { width: 1440, height: 2200 } }),
  page('a-mode', ATT.mode, { viewport: { width: 1440, height: 1300 } }),
  page('a-geofences', ATT.geofences),
  page('a-map', ATT.map, { waitFor: '.o_action_manager', actions: [{ wait: 8000 }] }),
  page('a-reasons', ATT.reasons),
  page('a-tags', ATT.tags),
  page('a-mine', ATT.mine),
  {
    id: 'a-emp-tab',
    url: '/odoo/employees/:id',
    find: EMP,
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1400 },
    actions: [tab('Asistencia'), { scroll: '.o_notebook' }],
  },
];

// Asistencia (Etapa 4): final captures.
const AS = 'products/odoo/asistencia';
/** Common jobs, rotated row by row in attendance lists: a unique job would point at a real person. */
const COMMON_JOBS = [
  'Auxiliar',
  'Chofer',
  'Ejecutivo de Call Center',
  'Técnico Instalador',
  'Montador',
  'Vigilante',
];
/** Where someone checked in (the map of an attendance) is never in the picture. */
const CHECK_IN_MAP = ['.ol-viewport'];
const asPage = (id, out, url, more = {}) => ({
  id,
  out: `${AS}/${out}`,
  url,
  waitFor: '.o_action_manager .o_action',
  clip: CONTENT,
  actions: [{ wait: 2500 }],
  ...more,
});
const asForm = (id, out, find, more = {}) =>
  asPage(id, out, '/odoo/action-431/:id', {
    find,
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1000 },
    hide: CHECK_IN_MAP,
    extraFields: { job_id: COMMON_JOBS },
    ...more,
  });

SHOTS.push(
  asPage('as-tablero', 'rh/01-tablero', ATT.dashboard, {
    viewport: { width: 1440, height: 1300 },
    fakeData: 'get_dashboard_data',
  }),
  asPage('as-gestion', 'rh/02-gestion-asistencias', ATT.management, {
    extraFields: { job_id: COMMON_JOBS },
  }),
  asForm('as-asistencia', 'rh/03-asistencia-por-revisar', [
    {
      model: 'hr.attendance',
      domain: [
        ['in_mode', 'in', ['systray', 'manual']],
        ['employee_id.job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  asForm('as-no-registro', 'rh/04-salida-no-registrada', [
    {
      model: 'hr.attendance',
      domain: [
        ['is_auto_closed', '=', true],
        ['employee_id.job_id.no_of_employee', '>', 2],
      ],
    },
  ]),
  asForm('as-automatica', 'rh/05-asistencia-automatica', [
    { model: 'hr.attendance', domain: [['in_mode', '=', 'automatic']] },
  ]),
  asPage('as-guardias', 'rh/06-guardias-sabatinas', ATT.guards, {
    extraFields: { job_id: COMMON_JOBS },
  }),
  asPage('as-intentos', 'rh/07-intentos-fallidos', ATT.attempts),
  asPage('as-reporte', 'rh/08-reporte-asistencias', ATT.report, {
    waitFor: '.modal-content',
    clip: '.modal-content',
  }),
  asPage('as-nomina', 'rh/09-reporte-nomina', ATT.payroll, {
    waitFor: '.modal-content',
    clip: '.modal-content',
  }),
  asPage('as-legal', 'rh/10-reporte-legal', ATT.legal, {
    waitFor: '.modal-content',
    clip: '.modal-content',
  }),
  // Only the cards and the rule: the list below shows which executives are automatic.
  asPage('as-modo', 'admin/01-modo-de-asistencia', ATT.mode, {
    viewport: { width: 1440, height: 600 },
  }),
  // Up to "Jornada": the kiosk section below shows the kiosk URL with its secret token.
  asPage('as-ajustes', 'admin/02-ajustes', ATT.settings, {
    viewport: { width: 1440, height: 1280 },
  }),
  asPage('as-geocerca', 'admin/03-geocerca-oficinas', '/odoo/action-1801/:id', {
    find: { model: 'hr.attendance.geofence', domain: [['name', 'ilike', 'Filiberto']] },
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1000 },
    actions: [{ wait: 6000 }],
  }),
  {
    id: 'as-rostros',
    out: `${AS}/rh/11-ficha-pestana-asistencia`,
    url: '/odoo/employees/:id',
    find: EMP,
    waitFor: '.o_form_view',
    viewport: { width: 1440, height: 1400 },
    clip: '.o_notebook',
    actions: [tab('Asistencia'), { scroll: '.o_notebook' }],
  },
);
