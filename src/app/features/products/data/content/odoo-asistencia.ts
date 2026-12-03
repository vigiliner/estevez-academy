import { Product } from '../../../../shared/models/product.model';

/** Asistencia: check-in/check-out con geolocalización, aprobación y reportes. */
export const ODOO_ASISTENCIA: Product = {
  slug: 'odoo-asistencia',
  familySlug: 'odoo-erp',
  moduleName: 'Asistencia',
  moduleSummary:
    'Check-in y check-out con geolocalización y foto, aprobación de registros, puntualidad y reportes para nómina.',
  moduleIcon: 'clock',
  moduleStage: 'Jornada diaria',
  name: 'Odoo ERP · Asistencia',
  shortDescription:
    'Documentación funcional y técnica del módulo de Asistencia en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.png',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es este módulo?',
      paragraphs: [
        'Es el módulo de Asistencias de Odoo, ampliado por Estevez.Jor con controles de geolocalización, geocercas, reconocimiento facial y foto, dirección IP y motivo — capturados en cada entrada y salida — más un flujo propio de aprobación (Pendiente / Aprobado / Rechazado), un cierre automático de asistencias olvidadas, un dashboard de puntualidad y reportes en Excel para nómina.',
      ],
    },
    {
      title: 'Roles de usuario',
      items: [
        'Empleado: registra su propia entrada y salida (desde su usuario o desde un quiosco/tablet compartido) y consulta su historial de asistencias y horas trabajadas.',
        'Encargado de Asistencia: revisa las asistencias marcadas como pendientes, las aprueba o rechaza con una observación, configura geocercas y consulta el dashboard y los reportes de asistencia/nómina.',
      ],
    },
    {
      title: 'Qué se captura en cada check-in/check-out',
      items: [
        'Geolocalización: latitud y longitud, con enlace directo a Google Maps.',
        'Geocerca: si la empresa tiene zonas definidas, se registra si el registro cayó dentro o fuera de alguna de ellas.',
        'Foto o reconocimiento facial (mutuamente excluyentes): una fotografía de la persona al momento de marcar, o su verificación automática por reconocimiento facial.',
        'Dirección IP y dispositivo: incluye si el check-in se hizo desde un celular y con qué plataforma (Android, iOS, Windows, etc.).',
        'Motivo: un texto libre opcional sobre por qué se marca la entrada o salida.',
        'Estas capturas son controles independientes que la empresa activa o desactiva por separado en Configuración — no todas tienen que estar activas al mismo tiempo.',
      ],
    },
    {
      title: 'Aprobación automática y manual',
      paragraphs: [
        'Cada vez que se registra o corrige una entrada, el sistema evalúa automáticamente dos condiciones: si hubo retardo (entrada después de las 8:10 a.m.) y si el check-in cayó dentro de alguna geocerca asignada al empleado.',
      ],
      items: [
        'Si no hubo retardo y el check-in cayó dentro de alguna geocerca asignada al empleado, la asistencia se aprueba sola con la etiqueta "Aprobado automáticamente".',
        'Si hubo retardo, o el empleado no tiene ninguna geocerca configurada, o marcó fuera de las suyas, la asistencia queda "Pendiente" con la etiqueta correspondiente (Retardo / Sin Geocerca / Fuera de geocerca) para que el Encargado de Asistencia la revise y decida aprobarla o rechazarla.',
      ],
    },
    {
      title: 'Cierre automático de asistencias olvidadas',
      paragraphs: [
        'Todos los días a las 23:58 (hora de México), un proceso automático busca asistencias con entrada registrada pero sin salida, y las cierra usando la misma hora de entrada como salida, marcándolas como "Cerrado Automáticamente". En el listado, esa salida se muestra como "No Registró" en vez de una hora, para diferenciarla de una salida real.',
      ],
    },
    {
      title: 'Dashboard de puntualidad',
      paragraphs: [
        'Muestra, para cada empleado, una cuadrícula día por día del mes en curso: una marca de presente (✅) o ausente (❌), o el código y color del tipo de ausencia si ese día tuvo un permiso/vacación aprobado.',
      ],
    },
    {
      title: 'Reportes para nómina',
      items: [
        'Reporte de Asistencias: un registro por cada entrada/salida en el rango de fechas elegido, con número de empleado, nombre, fecha y hora de entrada/salida, tipo, empresa y tipo de pago — pensado para auditar el detalle de marcaciones.',
        'Reporte de Nómina: una fila por empleado con sus datos generales (número, nombre, fecha de ingreso, empresa, departamento, puesto, tipo de pago), los totales del periodo (asistencias, vacaciones, retardos, incapacidades, permisos, faltas) y una columna por cada día del rango — pensado para alimentar directamente el proceso de nómina.',
        'Ambos se generan en Excel (.xlsx) y se pueden filtrar por rango de fechas, empresa y departamento (el de Asistencias también por tipo de pago).',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Dos módulos encadenados: `hr_attendance_controls_adv` (base de terceros, agrega geolocalización/geocerca/reconocimiento facial/foto/IP/motivo sobre `hr.attendance`) y `hr_attendance_estevez`, que lo extiende con el flujo de aprobación, el cierre automático, el dashboard y los reportes de nómina en Excel (usa pandas).',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.attendance (extendido dos veces): coordenadas y geocercas de entrada/salida, foto de entrada/salida, IP y dispositivo, motivo (de la base de terceros); y `status` (Pendiente/Aprobado/Rechazado), `tag_ids`, `is_auto_closed`, mapas embebidos de entrada/salida (de Estevez).',
        'hr.attendance.geofence: zona geográfica (polígono dibujado en un mapa) con empleados asignados; un check-in se compara contra las geocercas del empleado, no contra todas las de la empresa.',
        'hr.attendance.tag: etiquetas de asistencia — el paquete trae 4 predefinidas: Retardo, Sin Geocerca, Fuera de geocerca (rojas) y Aprobado automáticamente (verde).',
        'hr.attendance.reasons: catálogo de motivos disponibles para check-in/check-out (del módulo base de terceros).',
        'hr.attendance.approve.wizard / hr.attendance.reject.wizard / hr.attendance.photo.wizard / hr.attendance.location.wizard / hr.attendance.log.wizard: asistentes transitorios para aprobar, rechazar, ver la foto, ver la ubicación en mapa completo, y ver/agregar comentarios de una asistencia.',
        'attendance.report.wizard / payroll.report.wizard: asistentes que arman los dos reportes Excel a partir de hr.employee, hr.attendance y hr.leave combinados con pandas.',
      ],
    },
    {
      title: 'Lógica de aprobación automática',
      paragraphs: [
        'Cada vez que se escribe check_in, check_in_latitude/longitude, check_in_geofence_ids o employee_id en una asistencia, se recalculan sus etiquetas y estado: retardo si la hora local de entrada es posterior a las 8:10 a.m.; sin geocerca si el empleado no tiene ninguna geocerca asignada; fuera de geocerca si tiene geocercas pero el check-in no cayó dentro de ninguna de ellas. Sin ninguna de esas condiciones, el registro pasa a "Aprobado" automáticamente.',
      ],
    },
    {
      title: 'Automatizaciones (cron jobs)',
      paragraphs: [
        'Un cron diario a las 23:58 hora de México (04:58 UTC) busca asistencias con check_in pero sin check_out y las cierra igualando check_out a check_in, marcando `is_auto_closed = True`.',
      ],
    },
    {
      title: 'Seguridad',
      paragraphs: [
        'El módulo agrega el grupo "Empleado: Responsable de asistencia" (categoría "Registrar Asistencia"), restringido por regla de registro a sus propias asistencias (`employee_id.user_id = usuario actual`) y a lectura básica de datos de empleados. La aprobación/rechazo y el resto de la gestión usan los grupos estándar de Asistencias de Odoo (Encargado/Administrador), sin restricción adicional a nivel de permisos en los asistentes de aprobar/rechazar.',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        {
          label: 'Captura geolocalización/geocerca/IP/motivo en check-in y check-out',
          tone: 'done',
        },
        {
          label: 'Flujo de aprobación (Pendiente/Aprobado/Rechazado) con etiquetas automáticas',
          tone: 'done',
        },
        { label: 'Cierre automático de asistencias olvidadas (cron 23:58)', tone: 'done' },
        { label: 'Dashboard de puntualidad', tone: 'done' },
        { label: 'Reportes de Asistencias y de Nómina en Excel', tone: 'done' },
        {
          label: 'Reconocimiento facial (kiosco)',
          text: 'El motor (face-api.js) carga correctamente; no se probó un registro real por cámara en este recorrido.',
          tone: 'partial',
        },
        {
          label: 'Geocercas',
          text: 'Sin geocercas configuradas en este ambiente de prueba — no se pudo ver el editor de polígonos con datos reales.',
          tone: 'partial',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Empleado', 'Encargado de Asistencia'],
    rows: [
      { capability: 'Registrar mi propia entrada/salida', values: ['Sí', 'Sí (la propia)'] },
      { capability: 'Ver/editar asistencias de otros empleados', values: ['—', 'Sí'] },
      { capability: 'Aprobar o rechazar una asistencia pendiente', values: ['—', 'Sí'] },
      { capability: 'Configurar geocercas', values: ['—', 'Sí'] },
      { capability: 'Ver el dashboard de puntualidad', values: ['—', 'Sí'] },
      { capability: 'Generar reportes de Asistencias / Nómina', values: ['—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'empleado-asistencia',
      name: 'Empleado',
      summary:
        'Registra su propia entrada y salida (con geolocalización, foto o reconocimiento facial según lo que la empresa tenga activado) y consulta su historial de asistencias.',
      steps: [
        {
          title: 'Mis asistencias',
          description: [
            'Desde Asistencias → Información general se ve el propio historial agrupado por mes, con horas trabajadas y horas extra por cada registro de entrada/salida.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/empleado-asistencia/01-mis-asistencias.jpg',
              width: 1519,
              height: 784,
              alt: 'Historial de asistencias propio agrupado por mes, con horas trabajadas y extra',
            },
          ],
        },
        {
          title: 'Detalle de una asistencia',
          description: [
            'Cada registro muestra su estado (Pendiente / Aprobado / Rechazado) y, por separado para Entrada y Salida, la IP, el dispositivo, la geocerca detectada y un mapa con las coordenadas GPS capturadas.',
          ],
          businessRules: [
            'Si no hay señal GPS al marcar, el mapa se muestra vacío ("Sin ubicación GPS") en vez de fallar — el registro de asistencia se guarda igual.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/empleado-asistencia/02-detalle-asistencia.jpg',
              width: 1519,
              height: 784,
              alt: 'Detalle de una asistencia con las secciones de Entrada y Salida, IP, dispositivo y mapa GPS',
            },
          ],
        },
        {
          title: 'Modo quiosco (check-in compartido)',
          description: [
            'Asistencias → Modo quiosco abre una pantalla independiente pensada para una tablet o computadora compartida en la entrada del sitio de trabajo: reloj y fecha en grande, y una tarjeta para escanear una credencial RFID.',
            'Sin lector RFID, "Identify Manually" abre el directorio de empleados en tarjetas con foto, filtrable por departamento en el panel lateral; al tocar la propia tarjeta se registra la entrada o salida de esa persona en ese momento.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/empleado-asistencia/03-quiosco-escanear.jpg',
              width: 1568,
              height: 764,
              alt: 'Pantalla del quiosco compartido con reloj, fecha y tarjeta para escanear la credencial',
            },
            {
              src: 'products/odoo/manual/empleado-asistencia/04-quiosco-identificar.jpg',
              width: 1568,
              height: 764,
              alt: 'Directorio de empleados en tarjetas, filtrable por departamento, para identificarse manualmente en el quiosco',
            },
          ],
        },
      ],
    },
    {
      id: 'encargado-asistencia',
      name: 'Encargado de Asistencia',
      summary:
        'Revisa las asistencias pendientes de todo el personal, las aprueba o rechaza, configura geocercas y da seguimiento a la puntualidad general por el dashboard y los reportes.',
      steps: [
        {
          title: 'Revisar y aprobar asistencias pendientes',
          description: [
            'El listado de gestión muestra empleado, departamento, puesto, etiquetas (Retardo, Sin Geocerca, Fuera de geocerca, etc.) y el estado de cada asistencia, con botones directos para aprobar (✓ verde), rechazar (✗ rojo) o ver/agregar comentarios (💬).',
          ],
          businessRules: [
            'Rechazar una asistencia exige escribir una observación; aprobarla no la exige, pero se puede agregar una si se quiere dejar constancia.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-asistencia/01-gestion-pendientes.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado de gestión de asistencias con estado Pendiente y botones de aprobar/rechazar/comentar',
            },
            {
              src: 'products/odoo/manual/encargado-asistencia/02-aprobar-asistencia.jpg',
              width: 1519,
              height: 784,
              alt: 'Ventana Aprobar Asistencia con campo de observación opcional',
            },
          ],
        },
        {
          title: 'Dashboard de puntualidad',
          description: [
            'Una cuadrícula con un empleado por fila y un día por columna: ✅ si asistió, ❌ si faltó, o el color/código del tipo de ausencia si ese día tuvo un permiso o vacación aprobado, con el total del periodo por empleado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-asistencia/03-dashboard.jpg',
              width: 1519,
              height: 784,
              alt: 'Dashboard de puntualidad con la cuadrícula diaria de asistencia por empleado',
            },
          ],
        },
        {
          title: 'Configurar geocercas',
          description: [
            'Configuración → Geocercas permite dibujar zonas permitidas de check-in directamente sobre un mapa y asignarles los empleados que deben marcar dentro de ellas.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-asistencia/04-geocercas-mapa.jpg',
              width: 1519,
              height: 784,
              alt: 'Editor de geocercas sobre un mapa',
            },
          ],
        },
        {
          title: 'Generar reportes',
          description: [
            'Reportes → Reporte de Asistencias o Reporte de Nómina abren un asistente donde se elige el rango de fechas y, opcionalmente, empresa/departamento (y tipo de pago en el de Asistencias) antes de descargar el Excel.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-asistencia/05-reporte-asistencias.jpg',
              width: 1519,
              height: 784,
              alt: 'Asistente para generar el Reporte de Asistencias con filtros de fecha, empresa y departamento',
            },
          ],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'aprobar-asistencia',
      title: 'Aprobar o rechazar una asistencia pendiente',
      role: 'Encargado de Asistencia',
      summary: 'Resolver una asistencia marcada como Pendiente por retardo o problema de geocerca.',
      steps: [
        {
          title: 'Ubicar la asistencia',
          description:
            'En el listado de gestión, filtra o busca por empleado; las asistencias pendientes muestran el badge naranja "Pendiente" y su etiqueta (Retardo, Sin Geocerca o Fuera de geocerca).',
        },
        {
          title: 'Aprobar o rechazar',
          description:
            'Presiona el botón verde (✓) para aprobar — puedes agregar una observación opcional — o el botón rojo (✗) para rechazar, donde la observación es obligatoria. El estado se actualiza de inmediato en el listado.',
        },
      ],
    },
    {
      id: 'generar-reporte-nomina',
      featuredLabel: 'Reporte de nómina',
      title: 'Generar el reporte de nómina',
      role: 'Encargado de Asistencia',
      summary:
        'Exportar a Excel el resumen de asistencias, ausencias y faltas de un periodo, listo para nómina.',
      steps: [
        {
          title: 'Abrir el asistente',
          description: 'Reportes → Reporte de Nómina.',
        },
        {
          title: 'Elegir el periodo y filtros',
          description:
            'Define la fecha de inicio y fin del periodo a reportar, y opcionalmente filtra por empresa o departamento.',
        },
        {
          title: 'Descargar',
          description:
            'Al generar, se descarga un Excel con una fila por empleado: sus datos generales, los totales del periodo (asistencias, vacaciones, retardos, incapacidades, permisos, faltas) y una columna por cada día del rango.',
        },
      ],
    },
  ],
};
