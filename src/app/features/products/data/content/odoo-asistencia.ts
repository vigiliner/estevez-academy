import { ManualScreenshot, Product } from '../../../../shared/models/product.model';

/**
 * Asistencia, tal como funciona hoy en producción (Odoo 18 + hr_attendance_estevez 18.0.2.20).
 * Fuentes: menús y ajustes de producción leídos en modo solo lectura, las pantallas reales
 * (capturas con datos ficticios: fotos de la cara cambiadas por una silueta, el mapa de cada
 * checada oculto, puestos rotados y cifras del Tablero ficticias) y la especificación del módulo.
 * Las dudas abiertas para RH están en docs/revision-final-rh.md.
 */

const AS = 'products/odoo/asistencia';

const SHOT = {
  tablero: {
    src: `${AS}/rh/01-tablero.webp`,
    width: 1394,
    height: 1254,
    alt: 'Tablero de Asistencias: resumen de hoy, una fila por colaborador con su marca de cada día y los totales de faltas y retardos',
    hiDpi: true,
    markers: [
      {
        x: 61.1,
        y: 4.5,
        w: 75,
        h: 6.2,
        label: 'Periodo, empresa, establecimiento, registro patronal y departamento',
      },
      { x: 50, y: 12.4, w: 96.8, h: 6.9, label: 'Hoy: cuántos ya registraron' },
      { x: 26.9, y: 53.7, w: 2.8, h: 73.6, label: 'La columna de hoy' },
      { x: 94.1, y: 53.7, w: 6.5, h: 73.6, label: 'Faltas y retardos del periodo' },
      { x: 50, y: 95.1, w: 96.8, h: 6.2, label: 'Leyenda: toca una marca para filtrar' },
    ],
  },
  gestion: {
    src: `${AS}/rh/02-gestion-asistencias.webp`,
    width: 1394,
    height: 854,
    alt: 'Gestión asistencias: lista de hoy con etiquetas, hora de entrada, foto, mapa, salida, revisión y acciones',
    hiDpi: true,
    markers: [
      { x: 18, y: 3, w: 15.7, h: 4, label: 'Registrar asistencia manual' },
      { x: 32.1, y: 3, w: 12.6, h: 4, label: 'Ver bitácora manual' },
      { x: 41.5, y: 16.4, w: 8.4, h: 7.4, label: 'Etiquetas: Retardo, Fuera de geocerca…' },
      { x: 59.3, y: 16.3, w: 5.6, h: 4.8, label: 'Foto y mapa de la entrada' },
      { x: 92, y: 16.3, w: 7.6, h: 4.4, label: 'Aprobar, rechazar y comentar' },
    ],
  },
  porRevisar: {
    src: `${AS}/rh/03-asistencia-por-revisar.webp`,
    width: 1394,
    height: 954,
    alt: 'Asistencia pendiente con el aviso «Entrada con retardo. Entrada fuera de las geocercas», la jornada y la evidencia de la entrada',
    hiDpi: true,
    markers: [
      { x: 6.7, y: 8.8, w: 11.4, h: 3.8, label: 'Aprobar o Rechazar' },
      { x: 50.1, y: 16.3, w: 94.2, h: 4.8, label: 'Por qué está pendiente' },
      { x: 79.4, y: 24.2, w: 35.5, h: 6.8, label: 'Entrada, salida y tiempo trabajado' },
      { x: 21.5, y: 53.7, w: 37.4, h: 20.4, label: 'Evidencia: foto y geocerca de la entrada' },
      { x: 88.4, y: 8.8, w: 21.2, h: 3.8, label: 'Pendiente → Aprobada / Rechazada' },
    ],
  },
} satisfies Record<string, ManualScreenshot>;

const reportModal = (file: string, name: string): ManualScreenshot => ({
  src: `${AS}/rh/${file}`,
  width: 980,
  height: 536,
  alt: `Ventana del ${name}: periodo, filtros y los botones Previsualizar y Descargar Excel`,
  hiDpi: true,
  markers: [
    { x: 50, y: 28, w: 96.6, h: 21.8, label: 'Periodo (no puede pasar de hoy)' },
    {
      x: 50,
      y: 62.5,
      w: 96.6,
      h: 41.2,
      label: 'Empresa, departamento, tipo de pago y registro patronal',
    },
    { x: 6.8, y: 93.8, w: 10.5, h: 6, label: 'Previsualizar' },
    { x: 18.5, y: 93.8, w: 12.6, h: 6, label: 'Descargar Excel' },
  ],
});

export const ODOO_ASISTENCIA: Product = {
  slug: 'odoo-asistencia',
  familySlug: 'odoo-erp',
  moduleName: 'Asistencia',
  moduleSummary:
    'Entrada y salida desde el celular con ubicación, geocerca y reconocimiento facial; revisión de RH, tablero del mes y reportes para nómina.',
  moduleIcon: 'clock',
  moduleStage: 'Jornada diaria',
  name: 'Odoo ERP · Asistencia',
  shortDescription:
    'Cómo marcar la entrada y la salida, y cómo Recursos Humanos revisa, corrige y reporta las asistencias en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.webp',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es Asistencia?',
      summary:
        'Es el reloj checador del ERP: cada persona marca su entrada y su salida desde el celular, y Recursos Humanos revisa lo que no cuadra.',
      paragraphs: [
        'El empleado marca con el **botón de asistencia** de la barra de arriba del ERP (en el celular): Odoo toma su **ubicación**, revisa que esté dentro de su **geocerca** y compara su **rostro** con las fotos de su ficha. Si todo cuadra y llegó a tiempo, la asistencia queda **aprobada sola**; si llegó tarde o fuera de la geocerca, queda **pendiente** para que RH la revise.',
        'Con esas marcas Odoo arma el **Tablero de Asistencias** (una letra por persona y día) y los **reportes de Excel** que van a nómina.',
      ],
      items: [
        'Asistencias → **Tablero**: el mes de todos, con faltas y retardos.',
        'Asistencias → **Gestión asistencias**: la lista para revisar, aprobar y corregir.',
        'Asistencias → **Guardias sabatinas**: quién trabaja cada sábado.',
        'Asistencias → **Reportes**: Reporte de asistencias, Reporte de nómina y Reporte Legal.',
        'Asistencias → **Intentos fallidos**: las marcas que la app rechazó.',
        'Asistencias → **Configuración**: Ajustes, Modo de asistencia, Notificaciones de WhatsApp y los controles (geocercas, mapa de geocercas, motivos y etiquetas).',
        '**Mis asistencias** (`/odoo/my-attendances`): lo propio de cada empleado.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'Jorge Hernández llega a las oficinas de Filiberto 46 a las 07:55, abre el ERP en su celular y toca Marcar entrada. La cámara reconoce su rostro y su ubicación cae en la geocerca: la asistencia queda «Aprobado automáticamente». Al día siguiente marca a las 08:25: queda «Retardo» y pendiente, y RH la revisa.',
        },
      ],
    },
    {
      title: 'Quién hace qué',
      summary: 'El empleado solo marca y consulta lo suyo; Recursos Humanos revisa y reporta.',
      tables: [
        {
          title: 'Roles de Asistencia',
          columns: ['Rol', 'Quién es en Odoo', 'Qué puede hacer'],
          rows: [
            {
              cells: [
                'Empleado',
                'Cualquier colaborador con usuario',
                'Marcar su entrada y salida y ver «Mis asistencias» con los comentarios de RH. No puede editar sus asistencias.',
              ],
            },
            {
              cells: [
                'Aprobador de asistencia',
                'Personal de Talento Humano asignado en la ficha del empleado (Ajustes → Aprobadores → Asistencia)',
                'Revisar las asistencias de los empleados que tiene a cargo.',
              ],
            },
            {
              cells: [
                'Oficial de Asistencias (RH)',
                'Grupo «Oficial» de Asistencias',
                'Tablero, Gestión asistencias (aprobar, rechazar, comentar), registro manual, intentos fallidos, guardias sabatinas y reportes.',
              ],
            },
            {
              cells: [
                'Administrador de Asistencias',
                'RH, Dirección y administradores',
                'Además: Ajustes, Modo de asistencia, Notificaciones de WhatsApp, geocercas, motivos y etiquetas, y la bitácora manual.',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'El aprobador de asistencia tiene que ser de Talento Humano: si se elige a alguien de otra área, Odoo responde «El aprobador de asistencia debe ser de Talento Humano».',
        },
      ],
    },
    {
      title: 'Qué revisa Odoo al marcar',
      summary: 'Cada marca pasa por unos controles; la configuración de producción es esta.',
      tables: [
        {
          title: 'Controles configurados en producción',
          columns: ['Control', 'Menú de arriba (celular)', 'Kiosco', 'Qué pasa si falla'],
          rows: [
            {
              cells: [
                'Solo desde celulares',
                'Sí',
                '—',
                'El botón solo aparece en celulares y tabletas.',
              ],
            },
            {
              cells: [
                'Ubicación',
                'Sí',
                'Sí',
                'Sin ubicación no deja marcar: pide activar la ubicación.',
              ],
            },
            {
              cells: [
                'Geocercas',
                'Sí (sin bloquear)',
                'Sí (rechaza)',
                'Desde el celular se registra con «Fuera de geocerca» y queda pendiente; en el kiosco se rechaza.',
              ],
            },
            {
              cells: [
                'Reconocimiento facial',
                'Sí',
                'Sí',
                'Si el rostro no coincide con las fotos de su ficha, se rechaza. Sin fotos registradas, pide registrarlas.',
              ],
            },
            { cells: ['Foto sin reconocimiento', 'No', '—', '—'] },
            { cells: ['Motivo', 'No', '—', '—'] },
          ],
        },
      ],
      items: [
        'Cada marca rechazada cuenta como **intento fallido**: hay **10 por persona al día**. Al llegar a 10, la app pide acudir a Recursos Humanos, que puede **Permitir de nuevo**.',
        'Solo una jornada por día: con la jornada de hoy cerrada, no deja marcar otra entrada.',
        'Odoo guarda la ubicación, la IP, el navegador y el dispositivo de cada marca.',
      ],
    },
    {
      title: 'Reglas de la jornada',
      summary:
        'Retardo después de las 08:10, aprobación automática si todo cuadra y cierre automático de las jornadas sin salida.',
      tables: [
        {
          title: 'Cómo queda cada asistencia',
          columns: ['Situación', 'Etiqueta', 'Revisión'],
          rows: [
            {
              tone: 'success',
              cells: ['A tiempo y dentro de la geocerca', 'Aprobado automáticamente', 'Aprobada'],
            },
            { tone: 'warning', cells: ['Entrada después de las 08:10', 'Retardo', 'Pendiente'] },
            {
              tone: 'warning',
              cells: ['Fuera de las geocercas del empleado', 'Fuera de geocerca', 'Pendiente'],
            },
            {
              tone: 'neutral',
              cells: [
                'No marcó la salida',
                '«No registró» en la salida',
                'Odoo cierra la jornada sola',
              ],
            },
            { tone: 'info', cells: ['La capturó Recursos Humanos', 'Registro manual', 'Aprobada'] },
            { tone: 'info', cells: ['Modo automático', 'Aprobado automáticamente', 'Aprobada'] },
            {
              tone: 'neutral',
              cells: ['Viene del sistema anterior', 'System', 'La que decidió System'],
            },
          ],
        },
      ],
      items: [
        'La hora de retardo es la hora local del empleado: 08:10:59 todavía no es retardo.',
        'Cada hora Odoo cierra las entradas abiertas de días anteriores: la salida dice «No registró».',
        '**Aviso de entrada no registrada:** a las **08:30**, en día laborable y sin ausencia, si alguien no ha marcado le llega un mensaje de OdooBot en el ERP y por **WhatsApp**; se repite y el último aviso es a las **14:00**. No se avisa en descansos, festivos ni ausencias aprobadas.',
        '**Modo automático:** unos pocos colaboradores (Dirección) no marcan: Odoo registra su entrada entre 08:00 y 08:09 y su salida entre 18:00 y 18:30 (sábado de 12:00 a 12:30) en la geocerca Filiberto 46, solo en días laborales.',
      ],
      screenshots: [SHOT.porRevisar],
    },
    {
      title: 'Las marcas del Tablero y de los reportes',
      summary: 'Cada persona tiene una letra por día; nómina las usa para pagar.',
      tables: [
        {
          title: 'Marcas diarias',
          columns: ['Letra', 'Qué significa'],
          rows: [
            { tone: 'success', cells: ['A', 'Asistencia.'] },
            {
              tone: 'warning',
              cells: [
                'R',
                'Retardo. Cada 4.º retardo del periodo cuenta como falta en los reportes.',
              ],
            },
            { tone: 'danger', cells: ['F', 'Falta: día laborable sin asistencia ni ausencia.'] },
            {
              tone: 'info',
              cells: ['V · I · P', 'Vacaciones, incapacidad y permiso (de Tiempo personal).'],
            },
            { tone: 'neutral', cells: ['D', 'Descanso o día festivo.'] },
            {
              tone: 'neutral',
              cells: ['- · B', 'Antes de su ingreso y después de su baja (en los reportes).'],
            },
          ],
        },
      ],
      items: [
        'En el Tablero, el día de hoy sin registro no es falta todavía: sale como «Sin registro todavía».',
        'Un sábado con guardia de Descanso o Estudia es P, no falta.',
      ],
      screenshots: [SHOT.tablero],
    },
    {
      title: 'Guardias sabatinas',
      summary:
        'El horario incluye el sábado de 8:00 a 12:00; cada área rota quién trabaja, y RH lo carga por mes.',
      items: [
        'Por colaborador y sábado: **Asiste**, **Descanso**, **Estudia (paga horas)** o **Estudia (no paga horas)**.',
        'Quien no tiene guardia o tiene Asiste y no marca, tiene F. Con Descanso o Estudia queda P.',
        'RH descarga la plantilla de Excel por áreas y mes, la llenan los líderes y la sube con **Importar desde Excel**. Si una celda no se reconoce, no se importa nada y Odoo dice qué revisar.',
      ],
      screenshots: [
        {
          src: `${AS}/rh/06-guardias-sabatinas.webp`,
          width: 1394,
          height: 854,
          alt: 'Guardias sabatinas del mes por área, con la leyenda de tipos y el resumen del sábado',
          hiDpi: true,
          markers: [
            { x: 92.7, y: 6, w: 12.5, h: 4, label: 'Importar desde Excel' },
            { x: 21.1, y: 23.2, w: 38.2, h: 3, label: 'Asiste, Descanso y Estudia' },
            { x: 86.8, y: 32.7, w: 21.3, h: 8, label: 'Cuántos asisten y cuántos tienen permiso' },
          ],
        },
      ],
    },
    {
      title: 'Reportes para nómina',
      summary: 'Tres reportes de Excel, con previsualización antes de descargar.',
      tables: [
        {
          title: 'Reportes de Asistencia',
          columns: ['Reporte', 'Qué trae', 'Archivo'],
          rows: [
            {
              cells: [
                'Reporte de asistencias',
                'Una fila por empleado con sus datos, los totales (asistencias, vacaciones, retardos, incapacidades, permisos, faltas y TXT) y una columna por día con su letra y color.',
                'Reporte de Asistencias.xlsx',
              ],
            },
            {
              cells: [
                'Reporte de nómina',
                'El «Archivo de Incidencias» que se manda a nómina: encabezado con la empresa y el periodo, la letra que se paga por día, faltas e incapacidades.',
                'Archivo de Incidencias AAAA-MM-DD al AAAA-MM-DD.xlsx',
              ],
            },
            {
              cells: [
                'Reporte Legal',
                'Las checadas con su hora (A automática, M manual de RH, E salida estimada) y una hoja de incidencias.',
                'Excel',
              ],
            },
          ],
        },
      ],
      items: [
        'Filtros: periodo (no puede pasar de hoy ni ir al revés), empresa, departamento, tipo de pago y registro patronal.',
        '**Previsualizar** muestra la misma tabla que el Excel; desde ahí se descarga o se cambian los filtros.',
        'El retardo que se vuelve falta lleva el comentario «Retardo penalizado. Hora de entrada: HH:MM:SS».',
      ],
      screenshots: [reportModal('08-reporte-asistencias.webp', 'Reporte de asistencias')],
    },
    {
      title: 'Convivencia con System',
      summary:
        'Mientras System siga tomando asistencias, Odoo las trae y también le manda las suyas.',
      paragraphs: [
        'Cada 5 minutos Odoo trae de System las checadas de los últimos días: llevan la etiqueta **System** y su retardo y revisión los decide System. Las asistencias que se toman en Odoo (personales, manuales de RH y automáticas) se copian a System para sus reportes.',
      ],
      callouts: [
        {
          kind: 'warning',
          text: 'Sección temporal: describe la convivencia con System mientras siga activo.',
        },
      ],
    },
    {
      title: 'Preguntas frecuentes',
      items: [
        '¿Por qué no me aparece el botón de asistencia?: Solo se muestra en el celular o la tableta.',
        '¿Por qué me rechaza el rostro?: No coincide con las fotos de tu ficha o no hay fotos. Pide a RH que registre dos o tres fotos de frente, con buena luz, sin lentes ni gorra.',
        '¿Por qué ya no me deja marcar?: Llegaste a 10 intentos fallidos hoy. Acude a Recursos Humanos.',
        '¿Por qué mi asistencia está pendiente?: Llegaste después de las 08:10 o marcaste fuera de tu geocerca. RH la revisa.',
        '¿Qué hago si olvidé marcar?: Avisa a RH: puede hacer un registro manual con la justificación.',
        '¿Por qué dice «No registró» en mi salida?: No marcaste la salida; Odoo cerró la jornada sola.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Base: `hr_attendance` (Odoo 18). Extensión propia: `hr_attendance_estevez` (18.0.2.20): controles al marcar validados en el servidor, geocercas, reconocimiento facial, reglas de la jornada, revisión, intentos fallidos, tablero, reportes, avisos por OdooBot y WhatsApp, modo automático, registro manual, guardias sabatinas y la sincronización con System. Absorbió con código propio el módulo comprado `hr_attendance_controls_adv`.',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.attendance: entrada y salida con ubicación, IP, navegador y modo (Personal, Automática o Registro manual), foto, geocerca, motivo, etiquetas, retardo, revisión y `system_ref`.',
        'hr.attendance.geofence: polígono en el mapa con sus empleados y su ubicación laboral.',
        'hr.employee.faces: las fotos del rostro de cada empleado (el descriptor nunca sale del servidor).',
        'hr.attendance.attempt: los intentos fallidos, con el control que rechazó y la foto.',
        'hr.attendance.saturday.guard: las guardias sabatinas.',
      ],
    },
    {
      title: 'Automatizaciones',
      items: [
        'Cada hora: cierre de las entradas abiertas de días anteriores («No registró»).',
        'Cada 5 minutos: traer checadas de System, mandar las de Odoo a System, avisos de entrada no registrada y la asistencia automática.',
        'Las fotos de las marcas se guardan en un bucket privado de Cloud Storage.',
      ],
    },
    {
      title: 'Seguridad',
      items: [
        'El navegador nunca escribe asistencias: los controles se validan en el servidor al marcar.',
        'Geocercas y motivos: administrador de Asistencias; rostros: RH; aprobar y rechazar: oficial de Asistencias.',
        'El Tablero y su PDF solo los pide el oficial de Asistencias.',
        'El empleado solo lee sus asistencias y los comentarios de RH.',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Marcar con ubicación, geocerca y reconocimiento facial', tone: 'done' },
        { label: 'Revisión, intentos fallidos y registro manual', tone: 'done' },
        { label: 'Tablero, reportes de asistencias, nómina y Legal', tone: 'done' },
        {
          label: 'Avisos por OdooBot y WhatsApp, modo automático y guardias sabatinas',
          tone: 'done',
        },
        {
          label: 'Convivencia con System',
          text: 'Temporal: Odoo trae las checadas de System y le manda las suyas.',
          tone: 'partial',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Empleado', 'Oficial (RH)', 'Administrador'],
    rows: [
      { capability: 'Marcar entrada y salida', values: ['Sí', 'Sí (la propia)', 'Sí (la propia)'] },
      { capability: 'Ver mis asistencias y comentarios', values: ['Sí', 'Sí', 'Sí'] },
      { capability: 'Tablero de Asistencias', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Aprobar, rechazar y comentar', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Registro manual', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Intentos fallidos (Permitir de nuevo)', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Guardias sabatinas y reportes', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Ajustes, modo, geocercas y WhatsApp', values: ['—', '—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'empleado-asistencia',
      name: 'Empleado',
      summary: 'Marca tu entrada y tu salida desde el celular y revisa tus asistencias.',
      steps: [
        {
          title: 'Marcar tu entrada y tu salida',
          summary: 'Un botón en la barra de arriba del ERP, desde tu celular.',
          description: [
            'Abre el ERP en tu celular y toca el **botón de asistencia** de la barra de arriba. Ves la hora en grande y un botón circular.',
            'Permite la **ubicación** y la **cámara** cuando el navegador lo pida.',
            'Toca **marcar**: la cámara busca tu rostro y Odoo revisa tu ubicación. La lista te dice qué se revisó y si pasó.',
            'Al salir, haz lo mismo para marcar la salida.',
          ],
          businessRules: [
            'Tienes 10 intentos fallidos al día; cada rechazo te dice cuántos te quedan.',
            'Con la jornada de hoy cerrada ya no puedes marcar otra entrada.',
            'Si tu asistencia es automática, el botón dice «Tu asistencia es automática: no necesitas marcar tu entrada ni tomarte foto».',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Marca de frente, con buena luz y sin gorra. Si te rechaza por ubicación, revisa que el GPS esté encendido.',
            },
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Revisar Mis asistencias',
          summary: 'Tus días, el tiempo trabajado y los comentarios de RH.',
          description: [
            'Abre **Mis asistencias**. Arriba ves cuatro indicadores: **Hoy**, **Esta semana**, **Por revisar** y **Salidas sin registrar** (los dos últimos filtran la lista).',
            'Cada renglón es un día: entrada, salida, tiempo trabajado, etiquetas y revisión. «Sigue en jornada» si no has salido; «No registró» si no marcaste la salida.',
            'Si RH comentó, toca **Ver comentarios**.',
          ],
          pendingScreenshots: true,
        },
      ],
    },
    {
      id: 'encargado-asistencia',
      name: 'Recursos Humanos (oficial de Asistencias)',
      summary: 'Revisa, corrige y reporta las asistencias de todos.',
      steps: [
        {
          title: 'Revisar el Tablero de Asistencias',
          summary: 'El mes de todos en una hoja, con faltas y retardos.',
          description: [
            'Abre Asistencias → **Tablero**. Elige **Esta semana**, **Esta quincena** o **Este mes**, o fechas propias, y filtra por empresa, establecimiento, registro patronal o departamento.',
            'Arriba, **Hoy**: cuántos ya registraron, a tiempo, con retardo, con ausencia y sin registro todavía.',
            'Cada fila es un colaborador con su letra por día y, a la derecha, sus faltas (F) y retardos (R). Toca una marca de la leyenda para ver solo a quienes la tienen.',
            '**Asistencias por revisar** te lleva a lo pendiente.',
          ],
          screenshots: [SHOT.tablero],
        },
        {
          title: 'Aprobar o rechazar asistencias',
          summary: 'Gestión asistencias abre en hoy, con lo pendiente marcado.',
          description: [
            'Abre Asistencias → **Gestión asistencias**. Viene filtrada en **Hoy**; las filas por revisar llevan una franja amarilla.',
            'Revisa las **etiquetas** (Retardo, Fuera de geocerca, System), la hora, la **foto** y el **mapa** de la entrada.',
            'Usa los botones redondos para **aprobar**, **rechazar** o **comentar** sin abrir la asistencia.',
            'Al abrirla ves por qué está pendiente, la jornada y la **Evidencia** (foto, geocerca y dispositivo de la entrada y la salida). Presiona **Aprobar** o **Rechazar**.',
          ],
          businessRules: [
            'Rechazar pide una observación.',
            'El comentario lo lee el empleado en Mis asistencias.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'En el mapa de cada asistencia ves dónde marcó la persona. En este manual ese mapa se oculta a propósito, por privacidad.',
            },
          ],
          screenshots: [SHOT.gestion, SHOT.porRevisar],
        },
        {
          title: 'Salida no registrada y registro manual',
          summary: 'Lo que Odoo cierra solo y lo que RH captura por quien olvidó marcar.',
          description: [
            'Si alguien no marca su salida, Odoo cierra la jornada sola y la salida dice **«No registró»**: «El empleado no marcó su salida; la jornada se cerró sola».',
            'Si alguien trabajó pero olvidó marcar la entrada, presiona **Registrar asistencia manual**: elige al empleado, la fecha, la hora de entrada y escribe la **justificación**. Queda aprobada con la etiqueta «Registro manual».',
            '**Ver bitácora manual** muestra todo lo registrado a mano, con quién lo capturó y por qué.',
          ],
          businessRules: [
            'No puedes capturar tu propia asistencia, a futuro, ni un día que ya tiene asistencia.',
            'Si la hora pasa la tolerancia, el registro manual también es retardo.',
          ],
          screenshots: [
            {
              src: `${AS}/rh/04-salida-no-registrada.webp`,
              width: 1394,
              height: 954,
              alt: 'Asistencia con la salida «No registró» y el aviso de que la jornada se cerró sola',
              hiDpi: true,
              markers: [
                { x: 93.2, y: 23.4, w: 8, h: 3, label: 'No registró' },
                { x: 21.5, y: 69.8, w: 37.4, h: 8.7, label: 'La jornada se cerró sola' },
              ],
            },
          ],
        },
        {
          title: 'Liberar intentos fallidos',
          summary: 'Cuando alguien llega a 10 intentos, tú lo dejas intentar de nuevo.',
          description: [
            'Abre Asistencias → **Intentos fallidos**. Ves cada intento con su foto, el empleado, cuándo, si era entrada o salida, el control que lo rechazó (Rostro, Geocerca, Ubicación, Foto o Motivo) y el número de intento del día.',
            'Selecciona sus intentos y presiona **Permitir de nuevo**: dejan de contar y el empleado puede volver a marcar.',
          ],
          screenshots: [
            {
              src: `${AS}/rh/07-intentos-fallidos.webp`,
              width: 1394,
              height: 854,
              alt: 'Intentos fallidos sin registros hoy, con los controles que pueden rechazar una marca',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Cargar las guardias sabatinas',
          summary: 'Quién trabaja cada sábado, por área.',
          description: [
            'Abre Asistencias → **Guardias sabatinas**. Elige el mes (**1 mes** o **3 meses**) y el área.',
            'Descarga la plantilla, que la llenen los líderes con Asiste, Descanso o Estudia, y súbela con **Importar desde Excel**.',
            'A la derecha ves, por sábado, cuántos asisten y cuántos tienen permiso.',
          ],
          screenshots: [
            {
              src: `${AS}/rh/06-guardias-sabatinas.webp`,
              width: 1394,
              height: 854,
              alt: 'Guardias sabatinas con el botón Importar desde Excel',
              hiDpi: true,
              markers: [{ x: 92.7, y: 6, w: 12.5, h: 4, label: 'Importar desde Excel' }],
            },
          ],
        },
        {
          title: 'Sacar los reportes para nómina',
          summary: 'Elige el periodo y los filtros, previsualiza y descarga el Excel.',
          description: [
            'Abre Asistencias → **Reportes** y elige **Reporte de asistencias**, **Reporte de nómina** o **Reporte Legal**.',
            'Pon el **Periodo** y, si quieres, empresa, departamento, tipo de pago y registro patronal.',
            'Presiona **Previsualizar** para revisar la tabla, o **Descargar Excel** para bajar el archivo de una vez.',
          ],
          businessRules: ['Las fechas no pueden pasar de hoy ni ir al revés.'],
          screenshots: [
            reportModal('08-reporte-asistencias.webp', 'Reporte de asistencias'),
            reportModal('09-reporte-nomina.webp', 'Reporte de nómina'),
            reportModal('10-reporte-legal.webp', 'Reporte Legal'),
          ],
        },
        {
          title: 'Registrar las fotos del rostro de un empleado',
          summary: 'Sin fotos, el reconocimiento facial no lo deja marcar.',
          description: [
            'En la ficha del empleado, pestaña **Asistencia**, revisa sus **Geocercas** (vacío = puede registrarse en cualquier lugar).',
            'Presiona **Agregar** y registra dos o tres fotos del rostro: de frente, con buena luz, sin lentes ni gorra. Cada una se analiza al guardarla.',
          ],
          screenshots: [
            {
              src: `${AS}/rh/11-ficha-pestana-asistencia.webp`,
              width: 1314,
              height: 310,
              alt: 'Pestaña Asistencia de la ficha del empleado con sus geocercas y el botón Agregar para las fotos del rostro',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'admin-asistencia',
      name: 'Administrador de Asistencias',
      summary: 'Configura los controles, la jornada, los modos y las geocercas.',
      steps: [
        {
          title: 'Ajustes de asistencia',
          summary: 'Qué se revisa al marcar, la hora de retardo y los avisos.',
          description: [
            'Abre Asistencias → Configuración → **Ajustes**.',
            '**Registro desde el menú superior:** solo desde celulares, ubicación, geocercas (y si se bloquea fuera de ellas), reconocimiento facial, foto y motivo.',
            '**Registro en el kiosco:** ubicación, geocercas y reconocimiento facial.',
            '**Jornada:** la hora de retardo (08:10) y el aviso de entrada no registrada (08:30, último aviso a las 14:00, también por WhatsApp).',
          ],
          screenshots: [
            {
              src: `${AS}/admin/02-ajustes.webp`,
              width: 1394,
              height: 1234,
              alt: 'Ajustes de Asistencias: controles del menú superior y del kiosco, y la jornada',
              hiDpi: true,
              markers: [
                { x: 58.7, y: 21, w: 82.8, h: 31.3, label: 'Controles al marcar desde el celular' },
                { x: 29.5, y: 71.5, w: 12.2, h: 2.8, label: 'Retardo después de las 08:10' },
                { x: 63.3, y: 73.1, w: 12.2, h: 2.9, label: 'Aviso a las 08:30' },
              ],
            },
          ],
        },
        {
          title: 'Modo de asistencia',
          summary:
            'Personal, Automático o Registro manual, y la regla de la asistencia automática.',
          description: [
            'Abre Asistencias → Configuración → **Modo de asistencia**. Las tarjetas dicen cuántos colaboradores hay en cada modo.',
            '**Cómo funciona la asistencia automática:** entrada 08:00–08:09, salida 18:00–18:30 (sábado 12:00–12:30), en Filiberto 46, días laborales y sábados. Cámbiala con **Editar**.',
            'En la lista de abajo, el interruptor **Personal / Automático** de cada colaborador guarda al momento.',
          ],
          screenshots: [
            {
              src: `${AS}/admin/01-modo-de-asistencia.webp`,
              width: 1394,
              height: 554,
              alt: 'Modo de asistencia: tarjetas Personal, Automático y Registro manual, y la regla de la asistencia automática',
              hiDpi: true,
              markers: [
                { x: 50.2, y: 31.6, w: 80.5, h: 28.4, label: 'Cuántos hay en cada modo' },
                { x: 50.2, y: 69.7, w: 80.5, h: 40.2, label: 'La regla automática' },
                { x: 86.3, y: 55.3, w: 5.1, h: 5.1, label: 'Editar' },
              ],
            },
          ],
        },
        {
          title: 'Geocercas',
          summary: 'Las zonas donde cada empleado puede marcar.',
          description: [
            'Abre Configuración → Controles → **Geocercas** (o **Mapa de geocercas** para verlas todas).',
            'Cada geocerca tiene su zona dibujada en el mapa, su ubicación laboral y los empleados que pueden marcar dentro.',
            'La geocerca de una ubicación laboral la comparte todo el grupo de empresas.',
          ],
          screenshots: [
            {
              src: `${AS}/admin/03-geocerca-oficinas.webp`,
              width: 1394,
              height: 954,
              alt: 'Geocerca de las oficinas Filiberto 46 con su descripción, ubicación laboral y empleados',
              hiDpi: true,
              markers: [
                { x: 12.4, y: 24.2, w: 18.8, h: 2.8, label: 'Ubicación laboral' },
                { x: 74.8, y: 59, w: 46.8, h: 80, label: 'Empleados que marcan aquí' },
              ],
            },
          ],
        },
        {
          title: 'Notificaciones de WhatsApp',
          summary: 'A quién y a qué hora se avisa de la entrada no registrada.',
          description: [
            'Configuración → **Notificaciones de WhatsApp**: por empresa, el aviso, WhatsApp, primer y último aviso.',
            'Ahí mismo se marcan **puestos sin aviso** (por ejemplo, de supervisor hacia abajo en Construcción) y **empleados sin aviso**.',
            '**Enviar ahora** manda una ronda de avisos en ese momento.',
          ],
          pendingScreenshots: true,
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'marcar-asistencia',
      featuredLabel: 'Marcar entrada y salida',
      title: 'Marcar tu entrada y tu salida desde el celular',
      role: 'Empleado',
      summary: 'Cuatro pasos al llegar. Al salir, los mismos.',
      steps: [
        {
          title: 'Abre el ERP en tu celular',
          description: 'Toca el **botón de asistencia**, en la barra de arriba.',
        },
        {
          title: 'Da permiso',
          description: 'Si el navegador lo pide, permite la **ubicación** y la **cámara**.',
        },
        {
          title: 'Toca el botón circular',
          description: 'Mira de frente, con buena luz y sin gorra: la cámara busca tu rostro.',
        },
        {
          title: 'Revisa que haya pasado',
          description:
            'La lista te dice qué se revisó. Si te rechaza por ubicación, comprueba que el GPS esté encendido.',
        },
      ],
    },
    {
      id: 'aprobar-asistencia',
      featuredLabel: 'Revisar asistencias',
      title: 'Aprobar o rechazar una asistencia pendiente',
      role: 'Recursos Humanos',
      summary: 'Revisar los retardos y las marcas fuera de geocerca del día.',
      steps: [
        {
          title: 'Abre la lista',
          description: 'Asistencias → Gestión asistencias (viene en Hoy).',
        },
        {
          title: 'Revisa',
          description: 'Etiquetas, hora, foto y mapa de la entrada de cada fila pendiente.',
        },
        {
          title: 'Decide',
          description: 'Aprueba o rechaza (con observación) con los botones de la fila.',
        },
      ],
    },
    {
      id: 'generar-reporte-nomina',
      featuredLabel: 'Reporte de nómina',
      title: 'Sacar el reporte de nómina',
      role: 'Recursos Humanos',
      summary: 'El Archivo de Incidencias de la quincena, listo para nómina.',
      steps: [
        { title: 'Abre el reporte', description: 'Asistencias → Reportes → Reporte de nómina.' },
        {
          title: 'Elige el periodo',
          description: 'La quincena y, si hace falta, empresa, tipo de pago o registro patronal.',
        },
        {
          title: 'Revisa y descarga',
          description: 'Previsualizar para revisar; Descargar Excel para el archivo.',
        },
      ],
    },
    {
      id: 'registro-manual',
      title: 'Registrar la asistencia de quien olvidó marcar',
      role: 'Recursos Humanos',
      summary: 'Para que no salga con falta en nómina.',
      steps: [
        {
          title: 'Abre el registro',
          description: 'Gestión asistencias → Registrar asistencia manual.',
        },
        {
          title: 'Llénalo',
          description: 'Empleado, fecha, hora de entrada y la justificación.',
        },
        {
          title: 'Guarda',
          description: 'Queda aprobada con la etiqueta Registro manual y aparece en la bitácora.',
        },
      ],
    },
  ],
};
