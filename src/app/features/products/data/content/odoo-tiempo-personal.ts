import { Product } from '../../../../shared/models/product.model';

/** Tiempo personal: vacaciones, permisos e incapacidades. */
export const ODOO_TIEMPO_PERSONAL: Product = {
  slug: 'odoo-tiempo-personal',
  familySlug: 'odoo-erp',
  moduleName: 'Tiempo personal',
  moduleSummary:
    'Vacaciones, permisos e incapacidades con saldos por antigüedad y flujo de aprobación del jefe directo.',
  moduleIcon: 'calendar',
  moduleStage: 'Ausencias',
  name: 'Odoo ERP · Tiempo personal',
  shortDescription:
    'Documentación funcional y técnica del módulo de Tiempo personal (vacaciones, permisos e incapacidades) en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.png',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es este módulo?',
      paragraphs: [
        'Es el módulo estándar de Tiempo Personal (Time Off) de Odoo, donde cualquier empleado solicita vacaciones, permisos u otro tipo de ausencia, y su jefe directo o Recursos Humanos las aprueba. Estevez.Jor no lo modifica a fondo: lo conecta con la lógica de vacaciones por antigüedad y "Tiempo por Tiempo" que vive en el módulo de Empleados, y con el dashboard de puntualidad del módulo de Asistencia.',
        'Las Incapacidades (bajas médicas) se gestionan en su propio módulo dedicado ("Incapacidades Estevez"), pero cada incapacidad aprobada genera automáticamente una ausencia aquí, así que también aparece en el calendario y en los saldos de este módulo.',
      ],
    },
    {
      title: 'Roles de usuario',
      items: [
        'Empleado: solicita su propio tiempo personal (vacaciones, permisos, etc.), ve su calendario y el de su equipo, y consulta cuántos días tiene disponibles por cada tipo.',
        'Jefe directo / Encargado de Tiempo Personal: aprueba o rechaza las solicitudes de su equipo (primera aprobación) y, si el tipo de ausencia lo requiere, hay una segunda validación posterior. También aprueba las asignaciones de días y configura los tipos de tiempo personal, planes de acumulación y días festivos.',
      ],
    },
    {
      title: 'Tipos de tiempo personal configurados',
      paragraphs: [
        'La empresa tiene 7 tipos de tiempo personal definidos, cada uno con sus propias reglas de aprobación y si necesita o no una asignación previa de días:',
      ],
      items: [
        'Tiempo personal pagado — el tipo usado para vacaciones.',
        'Tiempo personal por enfermedad',
        'Sin pagar',
        'Días compensatorios — el tipo usado para "Tiempo por Tiempo" (TXT).',
        'Horas extra',
        'Permisos por paternidad/maternidad',
        'Tiempo personal en capacitación',
      ],
    },
    {
      title: 'Solicitar tiempo personal',
      paragraphs: [
        'Al crear una solicitud se elige el tipo, el rango de fechas y, si el tipo lo requiere, se ve una "Distribución por Períodos": si la solicitud abarca más de un periodo de vacaciones del empleado, el sistema muestra cuántos días tomará de cada uno antes de guardar.',
      ],
    },
    {
      title: 'Aprobación de solicitudes',
      paragraphs: [
        'Cada tipo de tiempo personal define su propio nivel de aprobación: sin validación, solo por el encargado de tiempo personal, o en dos pasos (primero el jefe directo del empleado, después el encargado de tiempo personal). Una solicitud en el segundo paso se muestra como "Segunda aprobación" y se resuelve con el botón "Validar" en vez de "Aprobar".',
      ],
    },
    {
      title: 'Asignaciones de días',
      paragraphs: [
        'Antes de poder tomar tiempo personal de un tipo que "Necesita asignación", tiene que existir una asignación aprobada que le dé esos días al empleado (por ejemplo, los días de vacaciones que le corresponden por su antigüedad). Las asignaciones también pasan por su propio flujo de aprobación, separado del de las solicitudes de ausencia.',
      ],
    },
    {
      title: 'Calendario de equipo',
      paragraphs: [
        'Información general muestra un calendario mensual con quién de tu equipo está o estará ausente, coloreado según el estado (Validado, Por aprobar, Rechazado) — útil para planear antes de aprobar una solicitud nueva.',
      ],
    },
    {
      title: 'Reportes',
      items: [
        'Por empleado: la ausencias del equipo agrupadas por empleado y tipo, con filtros por estado (Por aprobar, Aprobado, Segunda aprobación) y departamento.',
        'Por tipo: la misma información pero agrupada primero por tipo de tiempo personal.',
        'Balance: una tabla dinámica (pivote) con un empleado por fila y un tipo de tiempo personal por columna, mostrando días y horas planeados/tomados de cada uno — la vista más completa para ver de un vistazo cómo está repartido el tiempo personal de todo el equipo.',
      ],
    },
    {
      title: 'Días festivos, días obligatorios y planes de acumulación',
      paragraphs: [
        'Configuración → Días festivos define periodos (como "Public Time Off") que no cuentan como día laborable para nadie en la empresa. Días obligatorios marca fechas en las que, si un empleado toma tiempo personal, se le descuenta ese día obligatorio además de los días que pidió.',
        'Planes de acumulación define cómo un tipo de tiempo personal le va dando días a los empleados con el tiempo: un plan tiene una o más reglas escalonadas (por ejemplo, "después de 1 día: 1 día de vacaciones", "después de 4 años: 2 días", "después de 8 años: 3 días"), cada una con su propio límite máximo acumulable y su fecha de traspaso al siguiente periodo.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Módulo `hr_holidays` (Odoo estándar), sin un addon propio de Estevez que lo reemplace. Se conecta con dos módulos custom: `hr_estevez` (extiende `hr.leave` y `hr.leave.type` con la lógica de periodos de vacaciones y Tiempo por Tiempo) y `hr_attendance_estevez` (agrega el campo `code_id` a `hr.leave.type`, usado por el dashboard de Asistencia y el reporte de nómina). `hr_incapacity` también depende de `hr_holidays` para crear ausencias desde las incapacidades.',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.leave.type (extendido): `is_vacation` y `is_time_off_in_lieu` (de hr_estevez) marcan qué tipo de ausencia dispara la distribución por periodos de vacaciones o la creación automática de un registro de Tiempo por Tiempo; `code_id` (de hr_attendance_estevez) es el código corto que se muestra en el dashboard de puntualidad y en el reporte de nómina.',
        'hr.leave (extendido): `period_id` y `allocation_ids` guardan cómo se repartió una solicitud de vacaciones entre los periodos del empleado; `time_off_in_lieu_id` referencia el registro de Tiempo por Tiempo relacionado, si aplica.',
        'hr.leave.allocation: la asignación de días de un tipo a un empleado, con su propio estado de aprobación, independiente del de las solicitudes de ausencia.',
      ],
    },
    {
      title: 'Distribución automática por periodos',
      paragraphs: [
        'Al aprobar una ausencia de un tipo marcado `is_vacation`, hr_estevez sobrescribe la aprobación estándar para repartir los días solicitados entre los periodos de vacaciones del empleado (ver hr.vacation.period en el módulo de Empleados), empezando por el más antiguo con saldo disponible, y recalcula los días tomados/restantes de cada periodo afectado.',
      ],
    },
    {
      title: 'Tiempo por Tiempo (TXT)',
      paragraphs: [
        'Al aprobar una ausencia de un tipo marcado `is_time_off_in_lieu`, se crea automáticamente un registro de hr.time.off.in.lieu vinculado, ya aprobado. También es posible iniciar el trámite al revés: crear primero el TXT (en el módulo de Empleados) y que genere la ausencia correspondiente aquí.',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Solicitud y aprobación estándar (uno o dos niveles)', tone: 'done' },
        { label: 'Asignaciones de días con su propio flujo de aprobación', tone: 'done' },
        { label: 'Distribución automática por periodos de vacaciones', tone: 'done' },
        {
          label: 'Creación automática de Tiempo por Tiempo al aprobar una ausencia TXT',
          tone: 'done',
        },
        {
          label: 'Catálogo de tipos con Es Vacación / Es Tiempo por Tiempo marcados',
          text: 'En este ambiente de prueba, los 7 tipos existentes son los que trae Odoo por demo — ninguno tiene aún esas casillas marcadas, así que la distribución automática y el TXT automático no se activan hasta configurarlos.',
          tone: 'partial',
        },
        {
          label: 'Integración con Incapacidades',
          text: 'Verificada por código; no se probó en vivo en este recorrido.',
          tone: 'partial',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Empleado', 'Jefe directo / Encargado de Tiempo Personal'],
    rows: [
      { capability: 'Solicitar mi propio tiempo personal', values: ['Sí', 'Sí (lo propio)'] },
      { capability: 'Ver el calendario de mi equipo', values: ['Sí', 'Sí'] },
      { capability: 'Aprobar/rechazar solicitudes de otros', values: ['—', 'Sí'] },
      { capability: 'Aprobar asignaciones de días', values: ['—', 'Sí'] },
      { capability: 'Configurar tipos de tiempo personal', values: ['—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'empleado-tiempo',
      name: 'Empleado',
      summary: 'Solicita su propio tiempo personal y consulta su calendario y el de su equipo.',
      steps: [
        {
          title: 'Mi tiempo',
          description: [
            'El tablero muestra un calendario del año con los días ya validados, por aprobar o rechazados (según la leyenda de colores), y cuántas solicitudes están pendientes de respuesta. Desde aquí, "Nuevo" abre el formulario de solicitud.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/empleado-tiempo/01-mi-tiempo-calendario.jpg',
              width: 1519,
              height: 784,
              alt: 'Calendario anual de Mi tiempo con la leyenda de Validado, Por aprobar y Rechazado',
            },
          ],
        },
        {
          title: 'Solicitar tiempo personal',
          description: [
            'Se elige el Tipo de tiempo personal y las fechas; si el tipo lo requiere, aparece la sección "Distribución por Períodos" mostrando de qué periodo(s) de vacaciones se descontarán los días antes de guardar. También se puede adjuntar un justificante y agregar una descripción.',
          ],
          businessRules: [
            'Si el tipo elegido "Necesita asignación" y el empleado no tiene suficientes días asignados y aprobados, la solicitud no se puede completar hasta contar con esa asignación.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/empleado-tiempo/02-solicitar-tiempo-personal.jpg',
              width: 1568,
              height: 764,
              alt: 'Formulario Nuevo tiempo personal con tipo, fechas y la tabla de Distribución por Períodos',
            },
          ],
        },
      ],
    },
    {
      id: 'encargado-tiempo',
      name: 'Jefe directo / Encargado de Tiempo Personal',
      summary:
        'Aprueba las solicitudes de ausencia y las asignaciones de días de su equipo, y configura los tipos de tiempo personal, planes de acumulación y días festivos de la empresa.',
      steps: [
        {
          title: 'Aprobar solicitudes (uno o dos niveles)',
          description: [
            'Gestión → Tiempo personal, filtrado por "Esperándome", lista las solicitudes donde toca actuar. Una solicitud en su primer nivel muestra el badge "Por aprobar" con el botón "Aprobar"; si el tipo requiere una segunda validación, después de la primera aprobación pasa a "Segunda aprobación" con el botón "Validar".',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/01-aprobacion-dos-niveles.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado de tiempo personal con una solicitud Por aprobar y otra en Segunda aprobación',
            },
          ],
        },
        {
          title: 'Aprobar asignaciones de días',
          description: [
            'Gestión → Asignaciones lista las asignaciones de días pendientes de aprobar para el equipo, con botones directos de Aprobar/Rechazar por fila.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/02-asignaciones-pendientes.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado de asignaciones de días pendientes de aprobar',
            },
          ],
        },
        {
          title: 'Calendario del equipo',
          description: [
            'Información general muestra el calendario mensual de todo el equipo, coloreado por estado — útil antes de aprobar, para ver si varias personas coinciden en las mismas fechas.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/03-calendario-equipo.jpg',
              width: 1519,
              height: 784,
              alt: 'Calendario mensual del equipo con las ausencias de cada persona',
            },
          ],
        },
        {
          title: 'Configurar tipos de tiempo personal',
          description: [
            'Configuración → Tipos de tiempo personal lista los tipos existentes (Tiempo personal pagado, Por enfermedad, Sin pagar, Días compensatorios, Horas extra, Permisos por paternidad/maternidad, Tiempo personal en capacitación) con su nivel de aprobación.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/04-tipos-tiempo-personal.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado de los 7 tipos de tiempo personal configurados',
            },
          ],
        },
        {
          title: 'Detalle de un tipo de tiempo personal',
          description: [
            'Cada tipo define: si necesita asignación previa, si es de un día completo u horas, su nivel de aprobación, quién queda notificado como encargado, y las casillas propias de Estevez — "Es Vacación" y "Es Tiempo por Tiempo" (activan la distribución por periodos y el TXT automático) y "Código Para Reportes" (el código corto que aparece en el dashboard de Asistencia y en el reporte de nómina).',
          ],
          businessRules: [
            'Si "Es Vacación" y "Es Tiempo por Tiempo" quedan sin marcar en un tipo, las ausencias de ese tipo se aprueban con el flujo estándar de Odoo, sin la distribución por periodos ni la creación automática de TXT.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/05-tipo-configuracion.jpg',
              width: 1519,
              height: 784,
              alt: 'Formulario de un tipo de tiempo personal con Código Para Reportes, Es Vacación y Es Tiempo por Tiempo',
            },
          ],
        },
        {
          title: 'Consultar reportes',
          description: [
            'Reportes → Por empleado agrupa las ausencias del equipo por empleado y tipo, con filtros de estado (Por aprobar, Aprobado, Segunda aprobación) y departamento.',
            'Reportes → Balance arma una tabla dinámica con un empleado por fila y un tipo de tiempo personal por columna, mostrando días y horas planeados/tomados de cada uno.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/06-reporte-por-empleado.jpg',
              width: 1568,
              height: 764,
              alt: 'Reporte Por empleado agrupado por tipo de tiempo personal',
            },
            {
              src: 'products/odoo/manual/encargado-tiempo/07-reporte-balance.jpg',
              width: 1568,
              height: 764,
              alt: 'Reporte Balance en tabla dinámica con días y horas por empleado y tipo',
            },
          ],
        },
        {
          title: 'Planes de acumulación, días festivos y días obligatorios',
          description: [
            'Configuración → Planes de acumulación define reglas escalonadas de cómo un tipo de tiempo personal le da días a los empleados según su antigüedad (por ejemplo: 1 día tras el primer día trabajado, 2 días a los 4 años, 3 días a los 8 años), cada regla con su propio límite acumulable y fecha de traspaso.',
            'Configuración → Días festivos y Días obligatorios definen fechas especiales: un día festivo no cuenta como laborable para nadie; un día obligatorio descuenta ese día además de los solicitados si el empleado toma tiempo personal que lo cubre.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-tiempo/08-plan-acumulacion.jpg',
              width: 1568,
              height: 764,
              alt: 'Plan de acumulación con reglas escalonadas por años de antigüedad',
            },
          ],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'solicitar-tiempo-personal',
      title: 'Solicitar vacaciones u otro tiempo personal',
      role: 'Empleado',
      summary: 'Pedir días de ausencia de cualquier tipo configurado.',
      steps: [
        {
          title: 'Abrir la solicitud',
          description: 'Desde Mi tiempo, presiona "Nuevo".',
        },
        {
          title: 'Completar el formulario',
          description:
            'Elige el Tipo de tiempo personal y el rango de fechas. Si aparece la Distribución por Períodos, revísala antes de guardar; agrega una descripción o justificante si hace falta.',
        },
        {
          title: 'Guardar y esperar aprobación',
          description:
            'La solicitud queda "Por aprobar" hasta que tu jefe directo (y, si el tipo lo requiere, después el encargado de tiempo personal) la valide.',
        },
      ],
    },
    {
      id: 'aprobar-tiempo-personal',
      title: 'Aprobar una solicitud de tiempo personal',
      role: 'Jefe directo / Encargado de Tiempo Personal',
      summary: 'Resolver una solicitud de tu equipo, en uno o dos pasos según el tipo.',
      steps: [
        {
          title: 'Ubicar la solicitud',
          description:
            'Gestión → Tiempo personal, filtro "Esperándome" — ahí aparecen solo las solicitudes donde te toca actuar a ti.',
        },
        {
          title: 'Aprobar o validar',
          description:
            'Si está "Por aprobar", presiona "Aprobar". Si el tipo requiere doble validación y ya pasó el primer paso, verás "Segunda aprobación" con el botón "Validar" — ese es el paso final.',
        },
      ],
    },
  ],
};
