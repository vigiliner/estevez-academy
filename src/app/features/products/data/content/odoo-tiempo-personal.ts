import { DocSection, Product } from '../../../../shared/models/product.model';

/**
 * Tiempo personal: vacaciones, permisos e incapacidades, tal como funciona hoy en producción
 * (Odoo 18 + hr_estevez + hr_incapacity). Fuentes: configuración de producción leída en modo
 * solo lectura y el código de los módulos. Solo se afirma lo confirmado; las dudas abiertas
 * para RH están en docs/plan-pruebas.md (no se publican en el manual).
 */

/**
 * Sección de transición: mientras el sistema anterior (System) siga activo, algunas solicitudes
 * llegan desde ahí. Cuando System se apague, basta con quitar esta sección de `functionalDoc`.
 */
const SYSTEM_TRANSITION_SECTION: DocSection = {
  title: 'Transición: solicitudes que vienen de System',
  summary:
    'Mientras System siga activo, algunas vacaciones, permisos e incapacidades se capturan allá y aparecen en Odoo solo para consulta.',
  paragraphs: [
    'Cada 15 minutos Odoo trae de System lo que se creó o cambió allá. Esas solicitudes se ven en el calendario, en la ficha del empleado y en Gestión, pero **no se pueden aprobar, rechazar, editar ni cancelar en Odoo**: se resuelven en System y el cambio llega solo.',
    'Para reconocerlas: arriba del formulario aparece el aviso amarillo «Esta ausencia viene de System (solicitud N): se aprueba, rechaza o cancela en System», no hay botones de Aprobar o Rechazar, y en las listas de la ficha llevan la etiqueta «System».',
    'Si una solicitud de System no se pudo aplicar en Odoo (por ejemplo, porque el empleado no tenía días suficientes), queda registrada en Configuración → Incidencias de System para que un administrador la revise.',
  ],
  callouts: [
    {
      kind: 'warning',
      text: 'Sección temporal: describe la convivencia con System mientras siga activo. El flujo oficial es el de Odoo.',
    },
  ],
  screenshots: [
    {
      src: 'products/odoo/tiempo-personal/rh/10-solicitud-de-system.webp',
      width: 1394,
      height: 854,
      alt: 'Solicitud que viene de System, con el aviso amarillo y sin botones para aprobar o rechazar',
      hiDpi: true,
    },
  ],
};

export const ODOO_TIEMPO_PERSONAL: Product = {
  slug: 'odoo-tiempo-personal',
  familySlug: 'odoo-erp',
  moduleName: 'Tiempo personal',
  moduleSummary:
    'Vacaciones por antigüedad (LFT), permisos de ley y de la empresa, e incapacidades del IMSS, con aprobación del jefe y de RH.',
  moduleIcon: 'calendar',
  moduleStage: 'Ausencias',
  name: 'Odoo ERP · Tiempo personal',
  shortDescription:
    'Cómo pedir, aprobar y consultar vacaciones, permisos e incapacidades en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.webp',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es Tiempo personal?',
      summary:
        'Es donde se piden, aprueban y consultan las vacaciones, los permisos y las incapacidades de cada persona.',
      paragraphs: [
        'Todo empieza con una **solicitud**: el empleado elige qué quiere registrar (vacaciones, un permiso o una incapacidad) y las fechas. Odoo calcula en ese momento cuántos días le quedan, si se empalma con otra ausencia y quién la tiene que aprobar.',
        'Las vacaciones y los permisos pasan por **dos aprobaciones**: primero el aprobador de ausencias del empleado (casi siempre su jefe directo) y después Recursos Humanos. Las incapacidades las valida solo Recursos Humanos, contra el certificado del IMSS.',
        'Los días de vacaciones **no se asignan a mano**: Odoo los calcula solo con la fecha de ingreso de cada persona y la tabla de la Ley Federal del Trabajo, y los guarda en periodos (uno por año de antigüedad).',
      ],
      items: [
        'Tiempo personal → Mi tiempo → Mi tiempo personal: tus solicitudes y el botón «Nueva solicitud».',
        'Tiempo personal → Información general: el calendario de ausencias (de tu equipo o de toda la empresa, según tu rol).',
        'Tiempo personal → Gestión → Tiempo personal: todas las solicitudes, para aprobar (jefes con equipo y RH).',
        'Tiempo personal → Reportes: análisis por empleado y por tipo (RH).',
        'Empleados → ficha de la persona → pestañas Vacaciones, Permisos e Incapacidades: el saldo, los periodos, el calendario del año y el historial de cada persona.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'Ana López quiere irse de vacaciones del 13 al 17 de abril. Desde Mi tiempo personal elige «Vacaciones», marca las fechas y ve que le quedan 9 de sus 14 días. Envía la solicitud: le llega un correo a su jefe, que la aprueba; luego le llega a RH, que la valida. Ana recibe el correo «¡Tus vacaciones están aprobadas!» y sus días aparecen en el calendario.',
        },
      ],
    },
    {
      title: 'Quién hace qué',
      summary: 'Cada persona ve y hace cosas distintas según el rol que tiene asignado en Odoo.',
      tables: [
        {
          title: 'Roles de Tiempo personal',
          columns: ['Rol', 'Quién es en Odoo', 'Qué puede hacer'],
          rows: [
            {
              cells: [
                'Empleado',
                'Cualquier persona con usuario (rol «Empleado», «TI – Soporte funcional», etc.)',
                'Pedir sus vacaciones y permisos, registrar su incapacidad, ver su saldo, sus periodos y el estado de sus solicitudes.',
              ],
            },
            {
              cells: [
                'Aprobador de ausencias (jefe)',
                'La persona marcada como aprobador en la ficha del empleado; los roles «Gerencia de área» y «Calidad» tienen este permiso',
                'Aprobar o rechazar el **primer paso** de las solicitudes de su equipo y ver el calendario de su equipo.',
              ],
            },
            {
              cells: [
                'Recursos Humanos',
                'Roles «RH – Auxiliar de Gestión de Talento» y «RH – Coordinación y Gerencia de Talento»',
                'Aprobar el **segundo paso**, validar o rechazar incapacidades, subir formatos firmados, revisar saldos y periodos de cualquier persona y consultar reportes.',
              ],
            },
            {
              cells: [
                'Administrador de Tiempo personal',
                'Roles de RH, «Dirección», «Calidad – Auditores» y «TI – Desarrollo de software»',
                'Además de lo de RH: configurar tipos de ausencia, días festivos, días obligatorios y revisar las incidencias de System.',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Para saber quién aprueba tus ausencias, abre una solicitud nueva: abajo aparece «Aprueban: Jefe: … → Recursos Humanos». Si dice «Jefe: sin asignar», pide a RH que te asigne un aprobador.',
        },
      ],
    },
    {
      title: 'Tipos de ausencia y sus diferencias',
      summary:
        'Hay 11 tipos activos. Lo que cambia entre ellos es quién aprueba, si se piden por días u horas y si descuentan de tus vacaciones.',
      paragraphs: [
        'Los nombres de la tabla son exactamente los que aparecen en Odoo (Tiempo personal → Configuración → Tipos de tiempo personal).',
      ],
      tables: [
        {
          title: 'Tipos de ausencia configurados en producción',
          columns: [
            'Tipo',
            'Para qué es',
            'Se pide por',
            'Quién aprueba',
            '¿Descuenta vacaciones?',
            'Goce de sueldo',
          ],
          rows: [
            {
              cells: [
                'Vacaciones',
                'Días de descanso que te tocan por antigüedad (LFT).',
                'Días',
                'Jefe y después RH',
                'Sí, de tus periodos',
                'Sí',
              ],
            },
            {
              cells: [
                'Paternidad',
                'Nacimiento o adopción. LFT art. 132 fr. XXVII Bis. Máximo 5 días.',
                'Días',
                'Jefe y después RH',
                'No',
                'Sí',
              ],
            },
            {
              cells: [
                'Lactancia',
                'Reposos de media hora o una hora menos de jornada, hasta seis meses. LFT art. 170 fr. IV.',
                'Horas',
                'Jefe y después RH',
                'No',
                'Sí',
              ],
            },
            {
              cells: [
                'Voto, jurado o censo',
                'El tiempo necesario para votar o cumplir servicios de jurado, electorales y censales. LFT art. 132 fr. IX.',
                'Horas',
                'Jefe y después RH',
                'No',
                'Sí',
              ],
            },
            {
              cells: [
                'Fallecimiento de familiar',
                'Permiso que da la empresa (no viene de la ley). Sin máximo configurado.',
                'Días',
                'Jefe y después RH',
                'No',
                'Sí',
              ],
            },
            {
              cells: [
                'Matrimonio',
                'Permiso que da la empresa (no viene de la ley). Sin máximo configurado.',
                'Días',
                'Jefe y después RH',
                'No',
                'Sí',
              ],
            },
            {
              cells: [
                'Intercambio de tiempo',
                'Salir unas horas y reponerlas después (o cubrirlas con tu tiempo a favor).',
                'Horas',
                'Jefe y después RH',
                'No; mueve tu bolsa de tiempo',
                'Sí',
              ],
            },
            {
              cells: [
                'Permiso con goce de sueldo',
                'Permiso general con goce de sueldo.',
                'Días',
                'Jefe y después RH',
                'No',
                'Sí',
              ],
            },
            {
              cells: [
                'Permiso sin goce de sueldo',
                'Permiso general sin goce de sueldo.',
                'Días',
                'Jefe y después RH',
                'No',
                'No',
              ],
            },
            {
              cells: [
                'Incapacidad',
                'La crea Odoo solo cuando se registra una incapacidad del IMSS (no se pide a mano).',
                'Días',
                'Nadie: se aprueba sola',
                'No',
                'No (la paga el IMSS)',
              ],
            },
            {
              cells: [
                'Txt',
                'Tipo heredado del esquema anterior de «Tiempo por Tiempo». Para reponer horas hoy se usa «Intercambio de tiempo».',
                'Días',
                'Solo RH',
                '—',
                '—',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'warning',
          text: 'En el diálogo «Solicitar permiso» también aparece «Incapacidad» como tipo. Para una incapacidad del IMSS usa siempre **Registrar incapacidad** (pestaña Incapacidades o Nueva solicitud → Incapacidad): así queda el folio, el certificado y la validación de RH.',
        },
        {
          kind: 'tip',
          text: 'Ningún tipo exige un documento para poder enviar la solicitud. El justificante (formato firmado o certificado) se sube después, y RH lo revisa.',
        },
      ],
    },
    {
      title: 'Cómo se calculan tus vacaciones',
      summary:
        'Odoo calcula tus días solo, con tu fecha de ingreso y la tabla de la Ley Federal del Trabajo; nadie los captura a mano.',
      paragraphs: [
        'Cada año que cumples en la empresa abre un **periodo de vacaciones**. Los días de cada periodo dependen de la ley vigente en tu aniversario: si el aniversario fue antes del 1 de enero de 2023 se usa la tabla anterior; desde 2023, la tabla de «Vacaciones dignas».',
        'Los días son **hábiles**: no cuentan los fines de semana ni los días festivos. Si eliges un rango que solo tiene fines de semana o festivos, el diálogo te avisa «Elige días hábiles (sin fines de semana ni festivos)».',
      ],
      tables: [
        {
          title: 'Días de vacaciones por antigüedad (LFT art. 76)',
          columns: [
            'Antigüedad',
            'Ley vigente (aniversarios desde 2023)',
            'Ley anterior (aniversarios hasta 2022)',
          ],
          rows: [
            { cells: ['1 año', '12 días', '6 días'] },
            { cells: ['2 años', '14 días', '8 días'] },
            { cells: ['3 años', '16 días', '10 días'] },
            { cells: ['4 años', '18 días', '12 días'] },
            { cells: ['5 años', '20 días', '14 días'] },
            { cells: ['6 a 10 años', '22 días', '14 días (5 a 9 años) · 16 días (10 años)'] },
            { cells: ['11 a 15 años', '24 días', '16 días (hasta 14 años) · 18 días (15 años)'] },
            { cells: ['Cada 5 años más', '+2 días', '+2 días'] },
          ],
        },
      ],
      items: [
        'Vencimiento: los días de cada periodo vencen **18 meses** después del aniversario que los generó. La ficha avisa cuando un periodo está por vencer.',
        'Año en curso: puedes usar la parte proporcional de los días que vas ganando, redondeada hacia abajo.',
        'Días adelantados: si pides más de lo que tienes, Odoo puede prestarte días del siguiente periodo («adelantados»); el diálogo y el formato lo indican.',
        'Orden en que se descuentan: siempre primero del periodo más antiguo que siga vigente.',
        'Becarios: un puesto marcado «No genera vacaciones» no acumula días; empieza a acumular al cambiar a un puesto que sí.',
        'Recalcular: RH puede volver a calcular los periodos de una persona con «Recalcular periodos» (pestaña Vacaciones). Odoo además los actualiza solo cada día.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'Carlos Ramírez entró el 15 de marzo de 2022. Su primer aniversario (15/03/2023) ya fue con la ley vigente: 12 días, que vencieron el 15/09/2024. El segundo (15/03/2024) le dio 14 días y el tercero (15/03/2025), 16 días. Si hoy pide 5 días, Odoo los descuenta primero del periodo más antiguo que siga vigente.',
        },
        {
          kind: 'warning',
          text: 'Si te sale «Pides más de lo permitido: el máximo hoy es N días», ya contaste tus disponibles, los adelantados y lo que tienes pedido. Reduce las fechas o habla con RH.',
        },
      ],
      screenshots: [
        {
          src: 'products/odoo/tiempo-personal/empleado/02b-vacaciones-periodos.webp',
          width: 1298,
          height: 287,
          alt: 'Sección Periodos de la ficha: un periodo por año con días de derecho, disfrutados y restantes',
          hiDpi: true,
          markers: [
            {
              x: 50.1,
              y: 49.1,
              w: 30.5,
              h: 10,
              label: 'Derecho, disfrutados y restantes del periodo',
            },
            { x: 42.5, y: 58.2, w: 15.5, h: 8, label: 'Fecha en que vencen los días' },
            { x: 93, y: 89.2, w: 11.6, h: 11.5, label: 'Recalcular periodos (solo RH)' },
          ],
        },
      ],
    },
    {
      title: 'Qué pasa con una solicitud, paso a paso',
      summary:
        'Una solicitud de vacaciones o permiso pasa por el jefe y después por RH. En cada estado sabes quién tiene que actuar.',
      tables: [
        {
          title: 'Estados de una solicitud de vacaciones o permiso',
          columns: ['Estado', 'Qué significa', 'Quién actúa', 'Qué sigue'],
          rows: [
            {
              tone: 'warning',
              cells: [
                'Por aprobar jefe',
                'La enviaste y espera el primer visto bueno.',
                'Tu aprobador de ausencias',
                'Si la aprueba, pasa a «Por aprobar RH». Si la rechaza, queda «Rechazada».',
              ],
            },
            {
              tone: 'info',
              cells: [
                'Por aprobar RH',
                'Tu jefe ya la aprobó; falta Recursos Humanos.',
                'Recursos Humanos',
                'Si la aprueba, queda «Aprobada». Si la rechaza, queda «Rechazada».',
              ],
            },
            {
              tone: 'success',
              cells: [
                'Aprobada',
                'Ya es oficial: se descuenta de tu saldo y aparece en el calendario.',
                'Nadie (RH sube el formato firmado)',
                'Puede cancelarse si cambian los planes.',
              ],
            },
            {
              tone: 'danger',
              cells: [
                'Rechazada',
                'El jefe o RH no la aprobó; los días no se descuentan.',
                '—',
                'Puedes hacer una solicitud nueva con otras fechas.',
              ],
            },
            {
              tone: 'neutral',
              cells: ['Cancelada', 'Se anuló; los días regresan a tu saldo.', '—', 'Nada.'],
            },
          ],
        },
      ],
      items: [
        'En el formulario de Odoo la barra de estados muestra «Por aprobar → Aprobado → Cancelado»; en la ficha del empleado y en los diálogos se ven los nombres de la tabla.',
        'Solo el aprobador de ausencias del empleado puede aprobar el primer paso. Si otra persona lo intenta, Odoo responde «No le toca aprobar o rechazar esta solicitud en este paso».',
        'Si el empleado no tiene aprobador asignado, RH hace los dos pasos.',
        'Lo que pides queda «apartado»: mientras está por aprobar, ya no puedes volver a pedir esos mismos días.',
      ],
    },
    {
      title: 'Correos y avisos',
      summary: 'Odoo avisa por correo en cada cambio de estado de vacaciones y permisos.',
      tables: [
        {
          title: 'Correos que envía Tiempo personal',
          columns: ['Cuándo', 'A quién', 'Asunto'],
          rows: [
            {
              cells: [
                'Se envía la solicitud',
                'Al aprobador de ausencias',
                '«{Nombre} pide N días de vacaciones» o «{Nombre} pide un permiso: {tipo}»',
              ],
            },
            {
              cells: [
                'El jefe aprueba',
                'A los responsables del tipo de ausencia o, si no hay, a RH de Talento Humano',
                'El mismo asunto con «(ya la aprobó su jefe)»',
              ],
            },
            {
              cells: [
                'RH aprueba',
                'Al empleado',
                '«¡Tus vacaciones están aprobadas!» o «¡Tu permiso está aprobado!»',
              ],
            },
            {
              cells: [
                'Se rechaza',
                'Al empleado',
                '«Tu solicitud de vacaciones no fue aprobada» (o «de permiso»)',
              ],
            },
          ],
        },
      ],
      items: [
        'Los correos a quien aprueba traen los botones «✓ Revisar y aprobar» y «Rechazar», y el recordatorio de entregar el formato firmado a Recursos Humanos.',
        'Además del correo, a quien aprueba le aparece una actividad pendiente en Odoo.',
        'Las incapacidades no envían correos.',
        'Las solicitudes que llegan de System no envían correos.',
      ],
    },
    {
      title: 'Incapacidades',
      summary:
        'Una incapacidad se registra con su certificado del IMSS; RH la valida y sus días quedan como ausencia, sin contar como falta.',
      paragraphs: [
        'Cualquiera puede registrar una incapacidad: el propio empleado, su jefe o RH. Si la registra RH, queda validada de inmediato; si la registra otra persona, queda «Por validar» hasta que RH la revise contra el IMSS.',
        'Al registrarla, Odoo crea sola una ausencia del tipo «Incapacidad» en Tiempo personal para esas fechas. Si RH la rechaza, esa ausencia se cancela. Si se empalma con vacaciones o un permiso, Odoo no deja registrarla: «La incapacidad se empalma con otra ausencia del empleado…».',
      ],
      tables: [
        {
          title: 'Estados de una incapacidad',
          columns: ['Estado', 'Qué significa', 'Quién actúa'],
          rows: [
            {
              tone: 'warning',
              cells: ['Por validar', 'Se registró y espera la revisión de RH.', 'Recursos Humanos'],
            },
            {
              tone: 'success',
              cells: ['Validada', 'RH la confirmó contra el IMSS.', '—'],
            },
            {
              tone: 'danger',
              cells: [
                'Rechazada',
                'RH no la aceptó (con motivo); la ausencia en Tiempo personal se cancela.',
                '—',
              ],
            },
          ],
        },
      ],
      items: [
        'Tipos: Enfermedad General, Accidente de Trabajo, Enfermedad Laboral, Maternidad y Riesgo de Trabajo (este último lo usan las que vienen de System).',
        'Los días son naturales (se cuentan todos, incluidos fines de semana).',
        'El folio IMSS y el certificado (PDF o foto) no son obligatorios para registrar, pero RH los necesita para validar: súbelos desde el principio.',
        'Solo Recursos Humanos puede validar o rechazar; para rechazar hay que escribir el motivo.',
      ],
    },
    SYSTEM_TRANSITION_SECTION,
    {
      title: 'Preguntas frecuentes',
      items: [
        '¿Por qué no puedo pedir más días?: Ya usaste tus disponibles y los adelantados permitidos. El diálogo te dice el máximo de hoy.',
        '¿Puedo pedir vacaciones que todavía no gano?: Sí, como «días adelantados»: se descuentan de tu siguiente periodo.',
        '¿Por qué me dice «Se empalma con…»?: Ya tienes otra ausencia en esas fechas. Cancela una o cambia las fechas.',
        '«No le toca aprobar…»: Solo el aprobador de ausencias del empleado aprueba el primer paso; RH aprueba el segundo.',
        '«Tu usuario no tiene un empleado ligado»: Tu usuario de Odoo no está conectado a tu ficha de empleado. Pide a RH que lo revise.',
        '¿Tengo que subir algo para que me aprueben?: No para enviar la solicitud. Después imprimes el formato, lo firmas y RH lo sube a Odoo.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Base: `hr_holidays` (Odoo 18). Extensiones propias: `hr_estevez` (periodos de vacaciones por LFT, permisos de ley, bolsa de tiempo por tiempo, diálogos de solicitud, correos y sincronización con System), `hr_incapacity` (incapacidades del IMSS) y `hr_attendance_estevez` (código de reporte de cada tipo para Asistencia y nómina).',
        'No se usan asignaciones ni planes de acumulación de Odoo: en producción `hr.leave.allocation` y `hr.leave.accrual.plan` tienen 0 registros. El saldo vive en `hr.vacation.period`.',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.leave.type: campos propios `is_vacation` (Es Vacación), `permit_kind` (con goce / intercambio / sin goce), `permit_origin` (de ley / de la empresa), `permit_legal_basis` (fundamento legal), `permit_max_days` (máximo por permiso, 0 = sin tope) y `code_id` (código para reportes).',
        'hr.vacation.period: un periodo por año de antigüedad, con días de derecho, disfrutados y restantes, y su vencimiento a 18 meses.',
        'hr.vacation.allocation: cómo se repartió cada solicitud de vacaciones entre periodos («Distribución por Períodos» en el formulario).',
        'hr.leave: `period_id`, `allocation_ids`, `system_ref` (id de la solicitud en System) y `system_pdf_attachment_id` (formato firmado traído de System).',
        'hr.incapacity: empleado, tipo, fechas de inicio y fin (obligatorios), folio IMSS, certificado, fecha del incidente, observaciones, estado y la ausencia que genera (`leave_id`).',
      ],
    },
    {
      title: 'Automatizaciones',
      items: [
        'Diario — «Vacaciones: actualizar periodos»: recalcula los periodos de todos los empleados.',
        'Cada 15 minutos — «Tiempo personal: traer solicitudes de System» e «Incapacidades: traer de System».',
        'Al cambiar de estado una solicitud de vacaciones o permiso: correo propio (plantilla `mail_leave_request`) en lugar del aviso genérico de Odoo.',
        'Al registrar, cambiar o rechazar una incapacidad: se crea, ajusta o cancela su ausencia tipo «Incapacidad».',
      ],
    },
    {
      title: 'Seguridad',
      items: [
        'Cada persona ve sus propias solicitudes; el aprobador o jefe directo ve las de su equipo; RH ve todas.',
        'El primer paso solo lo aprueba el `leave_manager_id` del empleado; el segundo, el grupo «Time Off / Officer».',
        'Los saldos (`hr.vacation.period`) son de solo lectura en pantalla; solo RH puede recalcularlos.',
        'Las solicitudes con `system_ref` no se pueden aprobar, editar ni cancelar en Odoo.',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Vacaciones por antigüedad (LFT) con periodos y vencimiento', tone: 'done' },
        { label: 'Permisos de ley y de la empresa con fundamento y máximo', tone: 'done' },
        { label: 'Aprobación jefe → RH con correos propios', tone: 'done' },
        { label: 'Incapacidades con validación de RH y ausencia automática', tone: 'done' },
        {
          label: 'Convivencia con System',
          text: 'Temporal: las solicitudes de System son de solo lectura en Odoo hasta que System se apague.',
          tone: 'partial',
        },
        {
          label: 'Reportes → Balance y Configuración → Planes de acumulación',
          text: 'No se usan: dependen de asignaciones de Odoo, y aquí el saldo se calcula por periodos LFT.',
          tone: 'partial',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Empleado', 'Jefe (aprobador)', 'Recursos Humanos', 'Administrador'],
    rows: [
      {
        capability: 'Pedir vacaciones y permisos',
        values: ['Sí (los suyos)', 'Sí (los suyos)', 'Sí, de cualquiera', 'Sí, de cualquiera'],
      },
      {
        capability: 'Registrar una incapacidad',
        values: ['Sí', 'Sí (su equipo)', 'Sí (queda validada)', 'Sí'],
      },
      {
        capability: 'Ver saldo y periodos',
        values: ['Los suyos', 'Los suyos', 'De cualquiera', 'De cualquiera'],
      },
      {
        capability: 'Aprobar el primer paso',
        values: ['—', 'Sí, si es su aprobador', 'Si no hay aprobador', 'Si no hay aprobador'],
      },
      { capability: 'Aprobar el segundo paso', values: ['—', '—', 'Sí', 'Sí'] },
      { capability: 'Validar o rechazar incapacidades', values: ['—', '—', 'Sí', 'Sí'] },
      {
        capability: 'Calendario de ausencias',
        values: ['—', 'Su equipo', 'Toda la empresa', 'Toda la empresa'],
      },
      { capability: 'Configurar tipos y días festivos', values: ['—', '—', '—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'empleado-tiempo',
      name: 'Empleado',
      summary: 'Pide tus vacaciones, permisos e incapacidades y sigue cómo van.',
      steps: [
        {
          title: 'Entrar a Mi tiempo personal',
          summary: 'Aquí ves todas tus solicitudes y empiezas una nueva.',
          description: [
            'Abre la app **Tiempo personal**. Entras directo a Mi tiempo → **Mi tiempo personal**.',
            'Si todavía no has pedido nada, verás «Aún no tienes solicitudes» con el botón **Nueva solicitud**. Si ya tienes, aparecen en una lista con su estado.',
            'Nueva solicitud te pregunta «¿Qué quieres registrar?»: **Vacaciones**, **Permiso** o **Incapacidad**. Cada opción abre su propio diálogo (pasos siguientes).',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Si al presionar Nueva solicitud ves «Tu usuario no tiene un empleado ligado», tu usuario no está conectado a tu ficha. Pide a RH que lo revise.',
            },
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal.webp',
              width: 1394,
              height: 854,
              alt: 'Mi tiempo personal sin solicitudes, con el botón Nueva solicitud',
              hiDpi: true,
              markers: [{ x: 50.0, y: 67.4, w: 11.5, h: 6.5, label: 'Nueva solicitud' }],
            },
          ],
        },
        {
          title: 'Revisar tu saldo y tus periodos',
          summary:
            'En tu ficha de empleado, pestaña Vacaciones, ves cuántos días tienes y de dónde salen.',
          description: [
            'Abre **Empleados**, entra a tu ficha y elige la pestaña **Vacaciones**. Tiene cuatro secciones:',
            '**Resumen**: tus días disponibles, lo que tienes por aprobar, tus próximas vacaciones, tu antigüedad y cuántos días te tocarán en tu siguiente año.',
            '**Periodos**: una tarjeta por año de antigüedad con «Derecho» (días que ganaste), «Disfrutados» y «Restan» (o «Vencieron», si ya pasaron los 18 meses).',
            '**Calendario**: el año completo con tus vacaciones aprobadas, por aprobar, canceladas o rechazadas y los días festivos.',
            '**Solicitudes**: el historial con fechas, días, periodo, estado y si el formato firmado ya está cargado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/02-vacaciones-resumen.webp',
              width: 1298,
              height: 206,
              alt: 'Resumen de vacaciones: días disponibles, por aprobar y próximas vacaciones',
              hiDpi: true,
              markers: [
                { x: 6.8, y: 46, w: 11.5, h: 70, label: 'Días disponibles hoy' },
                { x: 68.2, y: 16.5, w: 13.4, h: 19, label: 'Solicitar vacaciones' },
                { x: 87.9, y: 26, w: 22.4, h: 44, label: 'Lo que tienes por aprobar' },
              ],
            },
            {
              src: 'products/odoo/tiempo-personal/empleado/02b-vacaciones-periodos.webp',
              width: 1298,
              height: 287,
              alt: 'Periodos de vacaciones con derecho, disfrutados y restantes',
              hiDpi: true,
              markers: [
                {
                  x: 50.1,
                  y: 49.1,
                  w: 30.5,
                  h: 10,
                  label: 'Derecho, disfrutados y restantes del periodo',
                },
                { x: 42.5, y: 58.2, w: 15.5, h: 8, label: 'Fecha en que vencen los días' },
                { x: 93, y: 89.2, w: 11.6, h: 11.5, label: 'Recalcular periodos (solo RH)' },
              ],
            },
            {
              src: 'products/odoo/tiempo-personal/empleado/02c-vacaciones-calendario.webp',
              width: 1298,
              height: 207,
              alt: 'Calendario del año con vacaciones aprobadas, por aprobar y días festivos',
              hiDpi: true,
            },
            {
              src: 'products/odoo/tiempo-personal/empleado/02d-vacaciones-solicitudes.webp',
              width: 1298,
              height: 797,
              alt: 'Historial de solicitudes de vacaciones con estado y formato firmado',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Pedir vacaciones',
          summary: 'Eliges las fechas y Odoo te dice al momento cuántos días te quedarían.',
          description: [
            'Desde Mi tiempo personal: **Nueva solicitud → Vacaciones**. También puedes usar el botón **Solicitar vacaciones** del Resumen en tu ficha.',
            'En «¿Qué días?» elige la fecha de inicio y la de fin, o usa un atajo: **1 día**, **Una semana**, **Dos semanas** o **Hasta fin de mes**.',
            'Revisa el cálculo: **disponibles**, **días hábiles que pides** y **te quedarían**. Debajo dice de qué periodo se descuentan.',
            'Si quieres, escribe un comentario (por ejemplo «Viaje familiar»). Abajo ves quién aprueba: «Jefe: … → Recursos Humanos».',
            'Presiona **Enviar solicitud**. Queda «Por aprobar jefe» y a tu jefe le llega un correo.',
          ],
          fields: [
            {
              name: '¿Qué días?',
              what: 'Fecha de inicio y fecha de fin. Solo cuentan los días hábiles.',
              required: true,
            },
            {
              name: 'Comentario',
              what: 'Algo que quieras que vea tu jefe, como el motivo del viaje.',
            },
          ],
          businessRules: [
            'El botón Enviar solicitud se desactiva si pides más de lo permitido, si se empalma con otra ausencia o si el rango no tiene días hábiles.',
            'Si pides más de lo que tienes, Odoo puede prestarte días del siguiente periodo: verás «Incluye N días adelantados (préstamo)».',
          ],
          callouts: [
            {
              kind: 'example',
              text: 'Ana tiene 9 días disponibles y pide «Una semana». El cálculo muestra 5 días hábiles y que le quedarían 4. Envía la solicitud y sigue trabajando normal hasta que la aprueben.',
            },
            {
              kind: 'warning',
              text: '«Pides más de lo permitido: el máximo hoy es N días»: reduce las fechas. El máximo ya incluye tus adelantados y lo que tienes pedido.',
            },
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/03-solicitar-vacaciones.webp',
              width: 650,
              height: 588,
              alt: 'Diálogo Solicitar vacaciones con fechas, cálculo de días y aprobadores',
              hiDpi: true,
              markers: [
                { x: 50, y: 34, w: 96, h: 14.5, label: 'Elige las fechas o un atajo' },
                {
                  x: 50,
                  y: 52.2,
                  w: 96,
                  h: 19.5,
                  label: 'Disponibles, días que pides y te quedarían',
                },
                { x: 42.2, y: 83.3, w: 58, h: 6.5, label: 'Quién aprueba' },
                { x: 88.5, y: 94.6, w: 19, h: 6.2, label: 'Enviar solicitud' },
              ],
            },
          ],
        },
        {
          title: 'Pedir un permiso',
          summary:
            'Eliges el tipo de permiso; Odoo te dice el fundamento legal, el máximo y si es por horas.',
          description: [
            'Desde Mi tiempo personal: **Nueva solicitud → Permiso** (o **Solicitar permiso** en la pestaña Permisos de tu ficha).',
            'En «Tipo de permiso» elige uno: Permiso con goce de sueldo, Permiso sin goce de sueldo, Intercambio de tiempo, Paternidad, Lactancia, Voto, jurado o censo, Fallecimiento de familiar o Matrimonio.',
            'Si el tipo se pide por horas (Intercambio de tiempo, Lactancia, Voto…), elige **Por horas** o **Día(s) completo(s)**. Por horas pides la fecha y el horario «Desde / Hasta».',
            'Revisa el cálculo: para un permiso con goce ves los días u horas y el **máximo de este permiso**, con su fundamento legal; para Intercambio de tiempo ves el saldo de tu bolsa y cuánto te quedaría por reponer.',
            'Escribe el motivo (opcional) y presiona **Enviar solicitud**.',
          ],
          fields: [
            { name: 'Tipo de permiso', what: 'El permiso que necesitas.', required: true },
            {
              name: 'Por horas / Día(s) completo(s)',
              what: 'Solo aparece en los permisos que se pueden pedir por horas.',
            },
            {
              name: '¿Qué días? o Fecha y horario',
              what: 'Las fechas, o el día con hora de inicio y fin.',
              required: true,
            },
            { name: 'Motivo', what: 'Por qué lo necesitas, por ejemplo «Cita médica».' },
          ],
          businessRules: [
            'Paternidad es de máximo 5 días. Si pides más, Odoo avisa «Este permiso es de máximo 5 días» y no deja enviar.',
            'En Intercambio de tiempo, si tu bolsa queda en negativo, esas horas las repones después trabajando de más.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/04-solicitar-permiso-paternidad.webp',
              width: 650,
              height: 654,
              alt: 'Diálogo Solicitar permiso con Paternidad elegido, máximo de 5 días y fundamento legal',
              hiDpi: true,
              markers: [
                { x: 50, y: 29.8, w: 96, h: 11, label: 'Tipo de permiso' },
                { x: 73.7, y: 54.3, w: 48, h: 10.4, label: 'Máximo de este permiso' },
                { x: 50, y: 62.7, w: 96, h: 5.4, label: 'Fundamento legal' },
              ],
            },
            {
              src: 'products/odoo/tiempo-personal/empleado/04b-solicitar-permiso-intercambio.webp',
              width: 650,
              height: 700,
              alt: 'Diálogo Solicitar permiso con Intercambio de tiempo por horas y saldo de la bolsa',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Registrar una incapacidad',
          summary: 'Capturas los días del certificado del IMSS; RH lo valida.',
          description: [
            'Desde Mi tiempo personal: **Nueva solicitud → Incapacidad** (o **Registrar incapacidad** en la pestaña Incapacidades de tu ficha).',
            'Elige el **tipo de incapacidad**: Enfermedad General, Accidente de Trabajo, Enfermedad Laboral, Maternidad o Riesgo de Trabajo.',
            'En «Días del certificado» pon la fecha de inicio y la de fin, o usa un atajo (3, 7, 14 o 28 días). Odoo te dice cuántos días naturales son y qué día regresas.',
            'Escribe el **Folio IMSS** y adjunta el **certificado** (PDF o foto). Agrega observaciones si hace falta.',
            'Presiona **Registrar**. Queda «Por validar» hasta que RH la revise; si la registra RH, queda validada de una vez.',
          ],
          fields: [
            {
              name: 'Tipo de incapacidad',
              what: 'La que dice tu certificado del IMSS.',
              required: true,
            },
            {
              name: 'Días del certificado',
              what: 'Del primer al último día de la incapacidad.',
              required: true,
            },
            {
              name: 'Folio IMSS',
              what: 'El folio impreso en el certificado, por ejemplo «XB 482113».',
            },
            { name: 'Certificado (PDF o foto)', what: 'La imagen o el PDF del certificado.' },
            {
              name: 'Observaciones',
              what: 'Si es inicial o subsecuente, o algo que RH deba saber.',
            },
          ],
          businessRules: [
            'Desde que se registra, esos días quedan como ausencia en Tiempo personal y no cuentan como falta.',
            'No se puede registrar si se empalma con vacaciones o un permiso del mismo empleado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/05-registrar-incapacidad.webp',
              width: 650,
              height: 768,
              alt: 'Diálogo Registrar incapacidad con tipo, días del certificado, folio IMSS y certificado',
              hiDpi: true,
              markers: [
                { x: 42.5, y: 25.4, w: 81, h: 9.5, label: 'Tipo de incapacidad' },
                { x: 50, y: 37.1, w: 96, h: 5.8, label: 'Días del certificado' },
                { x: 25.8, y: 68.1, w: 47, h: 5.6, label: 'Folio IMSS' },
                { x: 74.2, y: 68.1, w: 47, h: 5.6, label: 'Certificado (PDF o foto)' },
                { x: 91.5, y: 95.7, w: 13, h: 5, label: 'Registrar' },
              ],
            },
          ],
        },
        {
          title: 'Imprimir y entregar el formato firmado',
          summary: 'Después de enviar, imprimes el formato, lo firmas y lo entregas a RH.',
          description: [
            'Abre tu solicitud (desde Mi tiempo personal o desde la sección Solicitudes de tu ficha) y presiona **Imprimir formato**.',
            'Fírmalo y entrégalo a Recursos Humanos. RH lo sube a Odoo con **Subir firmado**; desde ese momento la solicitud muestra «Formato firmado: cargado».',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'El formato no es obligatorio para que te aprueben, pero RH lo guarda en tu expediente. En la lista de solicitudes, «Falta subir» te recuerda cuáles faltan.',
            },
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Seguir el estado de tu solicitud',
          summary: 'Cada solicitud muestra en qué paso va: tu jefe, RH o ya aprobada.',
          description: [
            'Al abrir una solicitud ves la línea de pasos: «✓ Solicitada → Jefe: … → Recursos Humanos», y al final «✓ Aprobada», «✕ Rechazada» o «Cancelada».',
            'También ves el saldo antes y después, el periodo del que se descuenta y si el formato firmado ya está cargado.',
            'Te llega un correo cuando RH la aprueba o si alguien la rechaza.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/02d-vacaciones-solicitudes.webp',
              width: 1298,
              height: 797,
              alt: 'Historial de solicitudes con su estado y el formato firmado',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'jefe-tiempo',
      name: 'Jefe (aprobador de ausencias)',
      summary: 'Aprueba o rechaza el primer paso de las ausencias de tu equipo.',
      steps: [
        {
          title: 'Saber que tienes algo por aprobar',
          summary: 'Te llega un correo y una actividad en Odoo.',
          description: [
            'Cuando alguien de tu equipo envía una solicitud, te llega un correo «{Nombre} pide N días de vacaciones» con los botones «✓ Revisar y aprobar» y «Rechazar».',
            'En Odoo también ves una actividad pendiente. Y en Tiempo personal → Gestión → Tiempo personal, el filtro **Esperándome** te muestra solo lo que te toca.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Aprobar o rechazar',
          summary: 'Revisa fechas y saldo, y decide.',
          description: [
            'Abre la solicitud. Revisa el empleado, el tipo, las fechas, los días solicitados y, a la derecha, cuántos días lleva ese año.',
            'Presiona **Aprobar** para pasarla a Recursos Humanos, o **Rechazar** si no procede.',
          ],
          businessRules: [
            'Solo puedes aprobar si eres el aprobador de ausencias de esa persona. Si no, Odoo responde «No le toca aprobar o rechazar esta solicitud en este paso».',
            'Las solicitudes que vienen de System no se aprueban en Odoo (ver «Transición: solicitudes que vienen de System»).',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Antes de aprobar, revisa el calendario (Información general) para ver si otra persona del equipo falta esos mismos días.',
            },
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/jefe/02-solicitud-por-aprobar.webp',
              width: 1394,
              height: 854,
              alt: 'Solicitud de Intercambio de tiempo por aprobar, con los botones Aprobar y Rechazar',
              hiDpi: true,
              markers: [
                { x: 3.8, y: 9.8, w: 5.4, h: 4.4, label: 'Aprobar' },
                { x: 9.6, y: 9.8, w: 5.8, h: 4.4, label: 'Rechazar' },
                { x: 86.8, y: 9.8, w: 22.2, h: 4.4, label: 'Estado de la solicitud' },
                { x: 73.7, y: 21.1, w: 46.5, h: 4.2, label: 'Días que lleva este año' },
              ],
            },
          ],
        },
        {
          title: 'Ver el calendario de tu equipo',
          summary: 'Información general te muestra quién de tu equipo falta y cuándo.',
          description: [
            'Abre Tiempo personal → **Información general**. Está filtrado por **Mi equipo**.',
            'Cada ausencia tiene un color por estado: relleno = Validado, rayado = Por aprobar, tachado = Rechazado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/rh/06-calendario-general.webp',
              width: 1394,
              height: 854,
              alt: 'Calendario de ausencias con la leyenda Validado, Por aprobar y Rechazado',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'rh-tiempo',
      name: 'Recursos Humanos',
      summary:
        'Aprueba el segundo paso, valida incapacidades, sube formatos firmados y revisa saldos de cualquier persona.',
      steps: [
        {
          title: 'Tu bandeja de pendientes',
          summary: 'Gestión → Tiempo personal, filtro «Esperándome».',
          description: [
            'Abre Tiempo personal → **Gestión → Tiempo personal**. El filtro **Esperándome** deja solo lo que te toca aprobar.',
            'A la izquierda puedes filtrar por **Estado** y por **Departamento**. Cada fila tiene accesos directos para **Aprobar** o **Rechazar**.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/rh/01-gestion-esperandome.webp',
              width: 1394,
              height: 854,
              alt: 'Lista de solicitudes con el filtro Esperándome y el panel de Estado y Departamento',
              hiDpi: true,
              markers: [
                { x: 41.4, y: 3, w: 11, h: 3.8, label: 'Filtro Esperándome' },
                { x: 8.3, y: 29.5, w: 15, h: 40, label: 'Filtrar por estado y departamento' },
                { x: 82.3, y: 96.1, w: 14.6, h: 3.8, label: 'Aprobar o rechazar desde la lista' },
              ],
            },
          ],
        },
        {
          title: 'Aprobar el segundo paso',
          summary: 'Lo que el jefe ya aprobó llega a ti como «Por aprobar RH».',
          description: [
            'Abre la solicitud y presiona **Aprobar** (queda «Aprobada» y el empleado recibe el correo) o **Rechazar**.',
            'Si el empleado no tiene aprobador de ausencias, tú haces los dos pasos.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Subir el formato firmado',
          summary: 'Cuando el empleado te entrega su formato firmado, lo subes a su solicitud.',
          description: [
            'Abre la solicitud (desde la ficha del empleado → Vacaciones o Permisos → Solicitudes) y presiona **Subir firmado**.',
            'La solicitud pasa a mostrar «Formato firmado: cargado» y en la lista desaparece «Falta subir».',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Revisar y recalcular los periodos de un empleado',
          summary:
            'Los días los calcula Odoo; tú revisas que la fecha de ingreso y el puesto sean correctos.',
          description: [
            'En la ficha del empleado → **Vacaciones → Periodos** ves cada año con su derecho, disfrutados y restantes.',
            'Si cambiaste la fecha de ingreso, el puesto o el historial, presiona **Recalcular periodos**. Odoo además los recalcula solo cada día.',
          ],
          businessRules: [
            'Los periodos no se editan a mano: si un saldo no cuadra, revisa la fecha de ingreso, «Vacaciones desde» y el historial de puestos.',
            'Recalcular nunca borra días que ya se tomaron.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/02b-vacaciones-periodos.webp',
              width: 1298,
              height: 287,
              alt: 'Periodos de vacaciones de un empleado con el enlace Recalcular periodos',
              hiDpi: true,
              markers: [
                {
                  x: 50.1,
                  y: 49.1,
                  w: 30.5,
                  h: 10,
                  label: 'Derecho, disfrutados y restantes del periodo',
                },
                { x: 42.5, y: 58.2, w: 15.5, h: 8, label: 'Fecha en que vencen los días' },
                { x: 93, y: 89.2, w: 11.6, h: 11.5, label: 'Recalcular periodos (solo RH)' },
              ],
            },
          ],
        },
        {
          title: 'Validar o rechazar incapacidades',
          summary: 'Revisas el certificado contra el IMSS y validas o rechazas con motivo.',
          description: [
            'Las incapacidades por validar aparecen en la pestaña **Incapacidades** de la ficha del empleado («Por validar (RH)»).',
            'Abre la incapacidad, revisa el folio IMSS y el certificado, y presiona **Validar**. Si no procede, **Rechazar** y escribe el motivo: su ausencia en Tiempo personal se cancela.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/rh/05-incapacidad-por-validar.webp',
              width: 1394,
              height: 854,
              alt: 'Incapacidad por validar con tipo, fechas, folio IMSS y certificado',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Calendario y reportes',
          summary: 'Ves las ausencias de toda la empresa y las analizas por empleado o por tipo.',
          description: [
            '**Información general**: quita el filtro «Mi equipo» para ver a toda la empresa.',
            '**Reportes → Por empleado**: días por empleado y tipo, con filtros por estado y departamento.',
            '**Reportes → Por tipo**: análisis por tipo de ausencia.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/rh/06-calendario-general.webp',
              width: 1394,
              height: 854,
              alt: 'Calendario de ausencias de toda la empresa',
              hiDpi: true,
            },
            {
              src: 'products/odoo/tiempo-personal/rh/06b-reporte-por-empleado.webp',
              width: 1394,
              height: 854,
              alt: 'Reporte de tiempo personal agrupado por empleado con número de días',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'admin-tiempo',
      name: 'Administrador',
      summary:
        'Configura los tipos de ausencia, los días festivos y revisa las incidencias de System.',
      steps: [
        {
          title: 'Tipos de ausencia',
          summary: 'Configuración → Tipos de tiempo personal.',
          description: [
            'La lista muestra los 11 tipos activos. Al abrir uno ves su configuración: **Código para reportes** (letra que usan Asistencia y nómina), **Aprobación** (sin validación, encargado, aprobador o ambos), **Tomar tiempo personal por** (día u horas), **Permiso** (con goce, sin goce o intercambio), **Origen del permiso** (de ley o de la empresa), **Fundamento legal**, **Máximo de días por permiso** y **Es Vacación**.',
          ],
          businessRules: [
            'Solo el tipo marcado «Es Vacación» descuenta de los periodos de vacaciones.',
            '«Máximo de días por permiso» en 0 significa sin tope.',
            'La columna «Aprobación de asignación» de la lista se refiere a asignaciones de días, que no se usan; la aprobación de las solicitudes está dentro de cada tipo, en «Aprobación».',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/admin/07-tipos-de-ausencia.webp',
              width: 1394,
              height: 854,
              alt: 'Lista de los 11 tipos de tiempo personal',
              hiDpi: true,
            },
            {
              src: 'products/odoo/tiempo-personal/admin/07b-tipo-paternidad.webp',
              width: 1347,
              height: 1360,
              alt: 'Configuración del permiso de Paternidad: de ley, fundamento legal y máximo de 5 días',
              hiDpi: true,
            },
            {
              src: 'products/odoo/tiempo-personal/admin/07c-tipo-vacaciones.webp',
              width: 1347,
              height: 1237,
              alt: 'Configuración del tipo Vacaciones con Es Vacación marcado',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Días festivos y días obligatorios',
          summary: 'Fechas que no cuentan como día hábil o en las que no se dan vacaciones.',
          description: [
            '**Configuración → Días festivos**: días que no cuentan como laborables para nadie; no se descuentan de las vacaciones.',
            '**Configuración → Días obligatorios**: fechas en las que todos deben trabajar.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/admin/08-dias-festivos.webp',
              width: 1394,
              height: 854,
              alt: 'Lista de días festivos del año',
              hiDpi: true,
            },
            {
              src: 'products/odoo/tiempo-personal/admin/08b-dias-obligatorios.webp',
              width: 1394,
              height: 854,
              alt: 'Lista de días obligatorios',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Incidencias de System',
          summary: 'Solicitudes de System que no se pudieron aplicar en Odoo.',
          description: [
            'Configuración → **Incidencias de System** lista cada solicitud de System que Odoo no pudo aplicar, con el motivo y el detalle (por ejemplo, «puede pedir hasta 0 días más…»).',
            'Corrige el dato en System o en Odoo y marca la incidencia como **Resuelta**.',
          ],
          callouts: [{ kind: 'warning', text: 'Temporal: existe mientras System siga activo.' }],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/admin/09-incidencias-system.webp',
              width: 1394,
              height: 854,
              alt: 'Lista de incidencias de System abiertas',
              hiDpi: true,
            },
          ],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'pedir-vacaciones',
      title: 'Pedir vacaciones',
      featuredLabel: 'Pedir vacaciones',
      role: 'Empleado',
      summary: 'De Nueva solicitud a «Por aprobar jefe» en un minuto.',
      steps: [
        {
          title: 'Abre la solicitud',
          description: 'Tiempo personal → Mi tiempo personal → Nueva solicitud → Vacaciones.',
        },
        {
          title: 'Elige las fechas',
          description:
            'Marca inicio y fin o usa un atajo. Revisa «disponibles», «días hábiles que pides» y «te quedarían».',
        },
        {
          title: 'Envía',
          description: 'Agrega un comentario si quieres y presiona Enviar solicitud.',
        },
        {
          title: 'Imprime y entrega el formato',
          description: 'Abre la solicitud, presiona Imprimir formato, fírmalo y entrégalo a RH.',
        },
      ],
    },
    {
      id: 'aprobar-ausencia',
      title: 'Aprobar una ausencia',
      featuredLabel: 'Aprobar una ausencia',
      role: 'Jefe / Recursos Humanos',
      summary: 'El jefe aprueba primero y RH después.',
      steps: [
        {
          title: 'Encuentra lo pendiente',
          description:
            'Tiempo personal → Gestión → Tiempo personal, filtro Esperándome (o el botón del correo).',
        },
        { title: 'Revisa', description: 'Fechas, días solicitados y el calendario del equipo.' },
        {
          title: 'Decide',
          description: 'Aprobar o Rechazar. El empleado recibe el correo con el resultado.',
        },
      ],
    },
    {
      id: 'registrar-incapacidad',
      title: 'Registrar una incapacidad',
      featuredLabel: 'Registrar incapacidad',
      role: 'Empleado / Recursos Humanos',
      summary: 'Con el certificado del IMSS en la mano.',
      steps: [
        {
          title: 'Abre el registro',
          description:
            'Nueva solicitud → Incapacidad, o pestaña Incapacidades → Registrar incapacidad.',
        },
        {
          title: 'Llena el certificado',
          description: 'Tipo, días, folio IMSS y foto o PDF del certificado.',
        },
        {
          title: 'Registra',
          description:
            'Queda Por validar hasta que RH la revise (si la registra RH, queda validada).',
        },
      ],
    },
  ],
};
