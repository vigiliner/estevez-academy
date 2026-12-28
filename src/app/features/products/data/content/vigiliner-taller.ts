import { DocTable, Product } from '../../../../shared/models/product.model';

/**
 * Taller Mecánico de Vigiliner, tal como funciona hoy en producción.
 * Fuentes: el código de producción (repo `new-vigiliner`, rama `main`, revisado el 2026-12-22), sus
 * especificaciones y las pantallas reales, capturadas en solo lectura con un taller ficticio
 * (scripts/capture/vigiliner/demo-taller.mjs).
 */

const VG = 'products/vigiliner/taller';

const SHOT = {
  dashboard: {
    src: `${VG}/admin/01-dashboard.webp`,
    width: 1360,
    height: 900,
    alt: 'Dashboard del Taller: siete indicadores arriba, el costo de mantenimiento por mes, el tiempo promedio de reparación y las unidades más costosas',
    hiDpi: true,
    markers: [
      {
        x: 49.7,
        y: 26.0,
        w: 96.6,
        h: 18.1,
        label: 'Lo que espera por ti: en ámbar, lo que requiere atención',
      },
      {
        x: 33.4,
        y: 55.1,
        w: 64.0,
        h: 37.5,
        label: 'Cuánto se gastó por mes en correctivo y preventivo',
      },
      {
        x: 82.4,
        y: 51.5,
        w: 31.3,
        h: 30.1,
        label: 'Cuánto tarda una reparación y cuántos preventivos van a tiempo',
      },
      { x: 25.3, y: 87.8, w: 47.8, h: 24.8, label: 'Las unidades que más han costado' },
    ],
  },
  reportes: {
    src: `${VG}/admin/02-reportes.webp`,
    width: 1360,
    height: 620,
    alt: 'Reportes de falla con folio, fecha, unidad, conductor, tipo de falla, origen y estado',
    hiDpi: true,
    markers: [
      { x: 28.6, y: 18.6, w: 55.9, h: 8.3, label: 'Busca y filtra; al entrar ves los pendientes' },
      {
        x: 93.1,
        y: 19.0,
        w: 11.8,
        h: 6.9,
        label: 'Nuevo reporte: captura una falla que te avisaron por teléfono',
      },
      {
        x: 73.9,
        y: 42.3,
        w: 7.1,
        h: 20.9,
        label: 'Origen: lo mandó el conductor o se capturó adentro',
      },
      { x: 87.8, y: 42.3, w: 8.9, h: 20.9, label: 'En qué va cada reporte' },
    ],
  },
  ordenes: {
    src: `${VG}/admin/03-ordenes.webp`,
    width: 1360,
    height: 620,
    alt: 'Órdenes de trabajo abiertas con folio, unidad, trabajo, prioridad y estado',
    hiDpi: true,
    markers: [
      { x: 28.7, y: 19.0, w: 56.1, h: 8.1, label: 'Busca y filtra; al entrar ves las abiertas' },
      { x: 93.2, y: 19.4, w: 11.0, h: 6.9, label: 'Nueva orden' },
      { x: 70.9, y: 57.5, w: 8.1, h: 51.0, label: 'La prioridad: qué se atiende primero' },
      { x: 85.2, y: 57.5, w: 14.0, h: 51.0, label: 'En qué paso va cada orden' },
    ],
  },
  orden: {
    src: `${VG}/admin/04-orden-de-trabajo.webp`,
    width: 1360,
    height: 900,
    alt: 'Detalle de una orden de trabajo en espera de refacciones: resumen, datos, totales y bitácora',
    hiDpi: true,
    markers: [
      { x: 17.4, y: 21.0, w: 30.4, h: 5.1, label: 'Folio, estado y prioridad' },
      {
        x: 88.2,
        y: 21.4,
        w: 17.2,
        h: 6.2,
        label: 'Los botones del paso en que va; cambian con el estado',
      },
      {
        x: 36.3,
        y: 70.7,
        w: 69.0,
        h: 56.8,
        label: 'Datos de la orden: se editan mientras siga abierta',
      },
      { x: 85.0, y: 51.7, w: 26.6, h: 18.7, label: 'Lo que lleva gastado' },
      { x: 85.0, y: 81.3, w: 26.6, h: 38.1, label: 'Bitácora: quién hizo qué y cuándo' },
    ],
  },
  requisiciones: {
    src: `${VG}/admin/05-requisiciones.webp`,
    width: 1360,
    height: 620,
    alt: 'Requisiciones de compra abiertas con folio, notas, orden de compra y estado',
    hiDpi: true,
    markers: [
      { x: 21.3, y: 18.6, w: 41.3, h: 8.3, label: 'Busca por folio, notas u orden de compra' },
      {
        x: 67.5,
        y: 42.2,
        w: 5.6,
        h: 20.7,
        label: 'OC: el número de la orden de compra, si ya existe',
      },
      { x: 81.8, y: 42.2, w: 13.9, h: 20.7, label: 'En qué va cada compra' },
    ],
  },
  calendario: {
    src: `${VG}/admin/06-calendario.webp`,
    width: 1360,
    height: 620,
    alt: 'Calendario de mantenimientos vencidos y próximos, con odómetro, último servicio y próximo servicio',
    hiDpi: true,
    markers: [
      { x: 9.4, y: 18.3, w: 17.2, h: 7.8, label: 'Calendario: qué toca. Planes: las reglas' },
      {
        x: 59.2,
        y: 59.8,
        w: 13.2,
        h: 33.3,
        label: 'Cuándo toca: por fecha, por kilómetros o lo que llegue primero',
      },
      { x: 74.2, y: 59.8, w: 7.5, h: 33.3, label: 'Vencido o próximo' },
      { x: 84.9, y: 55.3, w: 7.8, h: 5.6, label: 'La orden que ya se generó' },
      { x: 95.5, y: 46.1, w: 3.3, h: 5.9, label: 'Generar la orden o ajustar el último servicio' },
    ],
  },
  planes: {
    src: `${VG}/admin/07-planes.webp`,
    width: 1360,
    height: 620,
    alt: 'Planes de mantenimiento con el tipo de unidad, la frecuencia y cómo se genera la orden',
    hiDpi: true,
    markers: [
      { x: 93.6, y: 29.8, w: 10.3, h: 6.9, label: 'Nuevo plan' },
      { x: 46.6, y: 51.0, w: 13.2, h: 15.4, label: 'Cada cuántos kilómetros, días o ambos' },
      { x: 78.9, y: 51.0, w: 7.6, h: 15.4, label: 'Automática: Vigiliner crea la orden por ti' },
    ],
  },
  refacciones: {
    src: `${VG}/admin/08-refacciones.webp`,
    width: 1360,
    height: 620,
    alt: 'Inventario de refacciones con existencia, mínimo y costo de referencia',
    hiDpi: true,
    markers: [
      { x: 92.6, y: 19.4, w: 12.7, h: 6.9, label: 'Nueva refacción' },
      { x: 43.4, y: 59.1, w: 11.8, h: 51.9, label: 'Existencia: se calcula con los movimientos' },
      { x: 95.5, y: 36.2, w: 3.3, h: 6.1, label: 'Editar, ver movimientos o eliminar' },
    ],
  },
  historialUnidad: {
    src: `${VG}/admin/09-historial-de-unidad.webp`,
    width: 1360,
    height: 620,
    alt: 'Pestaña Mantenimiento en el historial de una unidad: número de órdenes, abiertas, costo y la lista',
    hiDpi: true,
    markers: [
      { x: 17.0, y: 43.2, w: 11.2, h: 6.3, label: 'Pestaña Mantenimiento' },
      { x: 22.6, y: 56.7, w: 43.9, h: 13.8, label: 'Cuántas órdenes y cuánto han costado' },
      { x: 49.7, y: 75.6, w: 98.1, h: 22.9, label: 'Cada orden; toca una para abrirla' },
    ],
  },
  proveedores: {
    src: `${VG}/admin/10-proveedores.webp`,
    width: 1360,
    height: 620,
    alt: 'Talleres y proveedores con tipo, contacto y teléfono',
    hiDpi: true,
    markers: [
      { x: 92.4, y: 19.0, w: 13.2, h: 6.9, label: 'Nuevo proveedor' },
      {
        x: 34.4,
        y: 49.5,
        w: 8.0,
        h: 33.5,
        label: 'El tipo: solo los talleres se pueden asignar a una orden',
      },
    ],
  },
  servicios: {
    src: `${VG}/admin/11-servicios.webp`,
    width: 1360,
    height: 620,
    alt: 'Catálogo de servicios con categoría y horas estimadas',
    hiDpi: true,
    markers: [
      { x: 92.7, y: 19.4, w: 12.1, h: 6.9, label: 'Nuevo servicio' },
      { x: 53.0, y: 59.5, w: 4.3, h: 51.0, label: 'Cuánto debería tardar' },
    ],
  },
  reportesMonitor: {
    src: `${VG}/monitorista/01-reportes.webp`,
    width: 1440,
    height: 620,
    alt: 'Reportes de falla vistos por un Monitorista, con el menú Reportes de taller',
    hiDpi: true,
    markers: [
      { x: 9.0, y: 53.1, w: 16.9, h: 7.6, label: 'Reportes de taller, en Operación' },
      { x: 93.5, y: 19.4, w: 11.2, h: 6.9, label: 'Nuevo reporte' },
      { x: 90.3, y: 49.9, w: 7.9, h: 20.7, label: 'En qué va cada reporte' },
    ],
  },
  reportar: {
    src: `${VG}/conductor/01-reportar.webp`,
    width: 420,
    height: 760,
    alt: 'Página Reportar una falla en un celular: el campo Número de la unidad y el botón Buscar',
    hiDpi: true,
    markers: [
      { x: 50, y: 40.6, w: 84, h: 5.4, label: 'El número de tu unidad' },
      { x: 50, y: 47.4, w: 84, h: 5.4, label: 'Buscar' },
    ],
  },
} as const;

const REPORT_STATES: DocTable = {
  title: 'Estados de un reporte de falla',
  columns: ['Estado', 'Qué significa'],
  rows: [
    { cells: ['Nuevo', 'Acaba de llegar y nadie lo ha visto.'], tone: 'info' },
    { cells: ['En revisión', 'Alguien ya lo está revisando.'], tone: 'warning' },
    { cells: ['Convertido en OT', 'Ya tiene una orden de trabajo.'], tone: 'success' },
    { cells: ['Descartado', 'No procede. El motivo queda escrito.'], tone: 'neutral' },
  ],
};

const ORDER_STATES: DocTable = {
  title: 'El camino de una orden de trabajo',
  columns: ['Estado', 'Qué significa', 'Qué puedes hacer'],
  rows: [
    {
      cells: [
        'Pendiente de aprobación',
        'Así nacen todas, las cree quien las cree.',
        'Aprobar, Rechazar… o Cancelar…',
      ],
      tone: 'warning',
    },
    {
      cells: ['Aprobada', 'Tiene el visto bueno.', 'Programar… o Cancelar…'],
      tone: 'info',
    },
    {
      cells: [
        'Programada',
        'Ya tiene fecha y taller.',
        'Iniciar trabajo, Desprogramar o Cancelar…',
      ],
      tone: 'info',
    },
    {
      cells: [
        'En proceso',
        'La están reparando.',
        'En espera de refacciones, Terminar… o Cancelar…',
      ],
      tone: 'info',
    },
    {
      cells: [
        'En espera de refacciones',
        'El trabajo está detenido porque falta una pieza.',
        'Reanudar o Cancelar…',
      ],
      tone: 'warning',
    },
    {
      cells: ['Terminada', 'El trabajo acabó; falta revisarlo.', 'Cerrar orden o Reabrir'],
      tone: 'success',
    },
    {
      cells: ['Cerrada', 'Todo listo. Ya no se edita.', 'Consultarla'],
      tone: 'success',
    },
    {
      cells: [
        'Rechazada o Cancelada',
        'No se hará. El motivo queda en la bitácora.',
        'Consultarla',
      ],
      tone: 'danger',
    },
  ],
};

const REQUEST_STATES: DocTable = {
  title: 'El camino de una requisición',
  columns: ['Estado', 'Qué significa'],
  rows: [
    { cells: ['Borrador', 'Todavía se puede corregir.'], tone: 'neutral' },
    { cells: ['Pendiente de aprobación', 'Espera el visto bueno.'], tone: 'warning' },
    { cells: ['Aprobada', 'Lista para pedirse a compras.'], tone: 'info' },
    { cells: ['Enviada a compras', 'Compras ya la tiene.'], tone: 'info' },
    { cells: ['Recibida', 'La pieza ya llegó.'], tone: 'success' },
    {
      cells: ['Rechazada o Cancelada', 'No se comprará. El motivo queda escrito.'],
      tone: 'danger',
    },
  ],
};

const REPORT_FIELDS = [
  { name: 'Unidad', what: 'La unidad que falla.', required: true },
  { name: 'Tipo de falla', what: 'Motor, frenos, llantas… Elige la más parecida.', required: true },
  {
    name: '¿Qué está pasando?',
    what: 'Qué se oye, qué se siente y desde cuándo. Mínimo 10 caracteres.',
    required: true,
  },
  { name: 'Kilometraje actual', what: 'Los kilómetros del tablero, si los tienes.' },
  { name: 'Fotos', what: 'Hasta tres, en JPG, PNG o WEBP, de 5 MB o menos cada una.' },
] as const;

const REVIEW_REPORT = [
  'Toca un reporte para leerlo completo, con sus fotos, su teléfono y su kilometraje.',
  'Si necesitas averiguar más, toca «Poner en revisión». Así los demás saben que ya lo viste.',
  'Si hay que reparar, toca «Convertir en orden de trabajo», elige la prioridad y, si la unidad no debe circular, marca «Unidad fuera de servicio».',
  'Si no procede, toca «Descartar…» y escribe el motivo.',
] as const;

export const VIGILINER_TALLER: Product = {
  slug: 'vigiliner-taller',
  familySlug: 'vigiliner',
  moduleName: 'Taller Mecánico',
  moduleSummary:
    'Del reporte de una falla a la unidad reparada: órdenes de trabajo, requisiciones, refacciones y mantenimientos.',
  moduleIcon: 'wrench',
  moduleStage: 'Reparación',
  moduleStory: {
    time: '11:20',
    title: 'Algo suena mal en los frenos',
    text: 'El conductor reporta la falla desde su celular, sin usuario ni contraseña. El taller la recibe, abre una orden de trabajo y la unidad queda reparada.',
  },
  name: 'Vigiliner · Taller Mecánico',
  shortDescription:
    'Reportes de falla, órdenes de trabajo, requisiciones, refacciones y mantenimientos preventivos.',
  status: 'disponible',
  iconUrl: 'products/vigiliner-icon.webp',
  logoUrl: 'products/vigiliner.webp',
  logoWidth: 333,
  logoHeight: 351,
  functionalDoc: [
    {
      title: '¿Qué es Taller Mecánico?',
      summary: 'Es el camino completo de una reparación, desde que alguien avisa hasta que cierra.',
      paragraphs: [
        'Todo empieza con un aviso: un conductor reporta una falla, o un mantenimiento preventivo llega a su fecha. De ahí nace una orden de trabajo, que alguien aprueba, se programa en un taller, se trabaja y se cierra.',
        'En el camino quedan guardados el costo, las refacciones, las compras y quién hizo cada cosa. Por eso después puedes saber cuánto ha costado cada unidad.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'A las 11:20 el conductor de la EJ-101 reporta que los frenos rechinan. A las 11:35 la orden está aprobada y a las 12:00 la unidad entra al taller. Falta un disco: se pide con una requisición. A las 16:45 la orden se cierra y la unidad vuelve a la ruta.',
        },
      ],
    },
    {
      title: 'Quién participa',
      summary: 'El conductor avisa, el monitorista filtra y el administrador decide.',
      items: [
        'Conductor: reporta la falla desde su celular. No necesita usuario ni contraseña.',
        'Monitorista: revisa los reportes, los convierte en orden de trabajo o los descarta. No ve el resto del taller.',
        'Admin de empresa: aprueba, programa y cierra las órdenes, pide compras y administra el inventario, los planes y los proveedores.',
      ],
    },
    {
      title: 'Las palabras del taller',
      summary: 'Tres folios que se parecen, pero son cosas distintas.',
      tables: [
        {
          title: 'Qué es cada folio',
          columns: ['Folio', 'Qué es', 'De dónde sale'],
          rows: [
            {
              cells: [
                'RP',
                'Un reporte de falla: el aviso.',
                'Del conductor o de alguien de adentro.',
              ],
            },
            {
              cells: [
                'OT',
                'Una orden de trabajo: la reparación.',
                'De un reporte, de una incidencia de falla mecánica, de un mantenimiento preventivo o a mano.',
              ],
            },
            {
              cells: [
                'RQ',
                'Una requisición: la compra que hace falta.',
                'De una orden de trabajo.',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Correctivo es reparar lo que ya falló. Preventivo es dar servicio antes de que falle.',
        },
      ],
    },
    {
      title: 'La unidad mientras la reparan',
      summary: 'Su estatus cambia solo al empezar y regresa solo al cerrar.',
      paragraphs: [
        'Si la orden está marcada como «Fuera de servicio», al tocar «Iniciar trabajo» la unidad pasa a «En mantenimiento». Al cerrar o cancelar la orden recupera el estatus que tenía antes.',
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Al convertir un reporte, la pantalla dice que la unidad pasa a «En taller». Es lo mismo que verás en Unidades como «En mantenimiento».',
        },
        {
          kind: 'warning',
          text: 'Si alguien cambia el estatus a mano durante el trabajo, Vigiliner respeta ese cambio y no lo regresa al cerrar.',
        },
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'La página para reportar no pide sesión',
      paragraphs: [
        'La página «Reportar una falla» es pública para que cualquier conductor la use desde su celular. Solo permite buscar una unidad por su número y mandar un reporte: no muestra órdenes, costos ni otros reportes.',
        'Un reporte no se puede borrar ni cambiar después de enviado. Solo cambia su estado.',
      ],
    },
    {
      title: 'Los pasos los cuida la base de datos',
      paragraphs: [
        'Una orden solo puede avanzar por el camino permitido. Aunque alguien intente saltarse un paso, por ejemplo de «Pendiente de aprobación» a «En proceso», la base de datos lo rechaza.',
        'Cada cambio se escribe en la bitácora con su autor y su hora.',
      ],
    },
    {
      title: 'De dónde sale el kilometraje',
      paragraphs: [
        'Los mantenimientos por kilometraje usan el odómetro registrado de la unidad, no lo que calcula el GPS. Si el odómetro está atrasado, el mantenimiento se verá al día cuando ya venció.',
        'Al cerrar una orden con odómetro de salida, el odómetro de la unidad se actualiza.',
      ],
    },
    {
      title: 'Órdenes que se crean solas',
      paragraphs: [
        'Todos los días a las 5:00, hora de la Ciudad de México, Vigiliner revisa los planes con «Generar la orden automáticamente». Si un mantenimiento ya toca, crea su orden, que nace pendiente de aprobación como cualquier otra.',
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Conductor', 'Monitorista', 'Admin de empresa'],
    rows: [
      { capability: 'Reportar una falla', values: ['Sí, sin usuario', 'Sí', 'Sí'] },
      { capability: 'Revisar y descartar reportes', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Convertir un reporte en orden', values: ['—', 'Sí', 'Sí'] },
      { capability: 'Órdenes de trabajo', values: ['—', '—', 'Sí'] },
      { capability: 'Requisiciones de compra', values: ['—', '—', 'Sí'] },
      { capability: 'Mantenimientos y planes', values: ['—', '—', 'Sí'] },
      { capability: 'Refacciones e inventario', values: ['—', '—', 'Sí'] },
      { capability: 'Talleres, proveedores y servicios', values: ['—', '—', 'Sí'] },
      { capability: 'Dashboard del taller', values: ['—', '—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'conductor',
      name: 'Conductor',
      summary: 'Avisas que algo anda mal en tu unidad, desde tu celular y en un par de minutos.',
      steps: [
        {
          title: 'Reportar una falla',
          summary: 'No necesitas usuario ni contraseña.',
          description: [
            'Detente en un lugar seguro. Nunca llenes el reporte manejando.',
            'Abre la página de Vigiliner en tu celular y toca «Reportar una falla».',
            'Escribe el número de tu unidad y toca «Buscar». Basta con el número. Si hay dos iguales, te pedirá también la placa.',
            'Revisa que sea tu unidad. Si no, toca «Cambiar unidad».',
            'Llena tus datos, cuenta qué pasa y toca «Enviar reporte».',
            'Guarda el folio que aparece: con él pueden decirte en qué va.',
          ],
          fields: [
            { name: 'Tu nombre', what: 'Nombre y apellido.', required: true },
            { name: 'Teléfono de contacto', what: 'Por si necesitan llamarte.' },
            ...REPORT_FIELDS.slice(1),
          ],
          callouts: [
            {
              kind: 'example',
              text: 'En lugar de «fallan los frenos», escribe: «Rechina al frenar desde ayer y el pedal se va hasta abajo». Con eso el taller sabe qué tan urgente es.',
            },
            {
              kind: 'warning',
              text: 'Si la unidad no frena, echa humo o no es seguro moverla, no esperes respuesta: detente y llama a monitoreo.',
            },
          ],
          screenshots: [SHOT.reportar],
        },
      ],
    },
    {
      id: 'monitor',
      name: 'Monitorista',
      summary: 'Eres el primer filtro: lees cada reporte y decides si el taller debe atenderlo.',
      steps: [
        {
          title: 'Revisar los reportes',
          summary: 'Que ninguna falla se quede sin respuesta.',
          description: [
            'En el menú, dentro de Operación, entra a «Reportes de taller». Al abrir ves los pendientes.',
            ...REVIEW_REPORT,
          ],
          tables: [REPORT_STATES],
          callouts: [
            {
              kind: 'tip',
              text: 'La orden que creas queda pendiente de aprobación. Desde ahí la lleva el administrador.',
            },
          ],
          screenshots: [SHOT.reportesMonitor],
        },
        {
          title: 'Capturar un reporte',
          summary: 'Cuando el conductor te avisa por teléfono.',
          description: [
            'Toca «Nuevo reporte».',
            'Elige la unidad y escribe lo que te cuenta el conductor.',
            'Guarda. En la lista aparece con origen «Interno».',
          ],
          fields: REPORT_FIELDS,
        },
      ],
    },
    {
      id: 'company-admin',
      name: 'Admin de empresa',
      summary:
        'Llevas el taller completo: apruebas, programas, compras, cuidas el inventario y cierras.',
      steps: [
        {
          title: 'Dashboard del taller',
          summary: 'Qué espera por ti hoy.',
          description: [
            'Entra a Taller Mecánico, en la barra de la izquierda.',
            'Empieza por las tarjetas en ámbar, «Requiere atención»: son reportes por revisar, órdenes y requisiciones por aprobar, mantenimientos vencidos y refacciones bajo mínimo.',
            'Más abajo ves cuánto se gasta al mes, cuánto tarda una reparación y qué unidades cuestan más.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Si una unidad aparece siempre entre las más costosas, abre su historial antes de aprobar otra reparación.',
            },
          ],
          screenshots: [SHOT.dashboard],
        },
        {
          title: 'Reportes de falla',
          summary: 'Lo que avisan los conductores.',
          description: REVIEW_REPORT,
          tables: [REPORT_STATES],
          businessRules: [
            'Los reportes no se borran. Descartar uno lo cierra, pero queda guardado con su motivo.',
          ],
          screenshots: [SHOT.reportes],
        },
        {
          title: 'Llevar una orden de trabajo',
          summary: 'De la aprobación al cierre, un paso a la vez.',
          description: [
            'En Órdenes de trabajo, toca la que quieras atender. Los botones de arriba cambian según el paso en que va.',
            'Aprueba la orden. Después toca «Programar…» e indica la fecha y el taller: las dos cosas son obligatorias.',
            'Cuando la unidad entre, toca «Iniciar trabajo».',
            'Agrega las tareas con su mano de obra y las refacciones. Los totales se suman solos.',
            'Si falta una pieza, toca «En espera de refacciones» y crea una requisición. Cuando llegue, toca «Reanudar».',
            'Al acabar, toca «Terminar…» y captura el odómetro de salida y el diagnóstico.',
            'Revisa el trabajo y toca «Cerrar orden». Si algo quedó mal, toca «Reabrir».',
          ],
          tables: [ORDER_STATES],
          callouts: [
            {
              kind: 'warning',
              text: 'Rechazar, cancelar y cerrar son definitivos: la orden ya no se puede editar ni retomar.',
            },
            {
              kind: 'tip',
              text: 'Escribe comentarios en la bitácora. Quien abra la orden mañana sabrá qué pasó sin preguntarte.',
            },
          ],
          practice: 'workshop',
          screenshots: [SHOT.ordenes, SHOT.orden],
        },
        {
          title: 'Crear una orden a mano',
          summary: 'Cuando no hay un reporte de por medio.',
          description: [
            'En Órdenes de trabajo, toca «Nueva orden».',
            'Llena los datos y guarda. Queda pendiente de aprobación, aunque la hayas creado tú.',
          ],
          fields: [
            { name: 'Unidad', what: 'La que entra al taller.', required: true },
            {
              name: 'Tipo',
              what: 'Correctivo si ya falló, Preventivo si es un servicio.',
              required: true,
            },
            { name: 'Prioridad', what: 'Baja, Media, Alta o Urgente.', required: true },
            { name: 'Trabajo a realizar', what: 'Qué hay que hacer.', required: true },
            {
              name: 'Unidad fuera de servicio durante el trabajo',
              what: 'Márcala si no podrá usarse mientras la reparan.',
            },
          ],
        },
        {
          title: 'Requisiciones de compra',
          summary: 'Pide lo que falta y sigue la compra hasta que llega.',
          description: [
            'Abre la orden de trabajo y, en «Requisiciones de compra», toca «Nueva requisición». La orden debe estar aprobada y sin terminar.',
            'Agrega al menos una partida, con su cantidad y su costo aproximado. Se guarda como borrador.',
            'Revísala y toca «Enviar a aprobación». Después toca «Aprobar».',
            'Cuando se la pases a compras, toca «Marcar enviada a compras…». Si ya hay orden de compra, escribe su número.',
            'Al llegar la pieza, toca «Marcar recibida».',
          ],
          tables: [REQUEST_STATES],
          callouts: [
            {
              kind: 'warning',
              text: 'Vigiliner no hace la compra ni mueve el inventario. Si la pieza entra al almacén, registra la entrada en Refacciones.',
            },
          ],
          screenshots: [SHOT.requisiciones],
        },
        {
          title: 'Calendario de mantenimientos',
          summary: 'Qué unidad necesita servicio y cuándo.',
          description: [
            'Entra a Mantenimientos. En «Calendario» ves primero los vencidos y los próximos.',
            'En el menú de los tres puntos toca «Generar orden preventiva» para mandar la unidad al taller.',
            'Si el servicio se hizo fuera de Vigiliner, toca «Ajustar último servicio…» y escribe la fecha y el kilometraje.',
          ],
          tables: [
            {
              title: 'Estados de un mantenimiento',
              columns: ['Estado', 'Qué significa'],
              rows: [
                { cells: ['Vencido', 'Ya pasó su fecha o sus kilómetros.'], tone: 'danger' },
                { cells: ['Próximo', 'Faltan 15 días o 1,000 km, o menos.'], tone: 'warning' },
                { cells: ['Al día', 'Todavía no toca.'], tone: 'success' },
              ],
            },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'El kilometraje sale del odómetro registrado de la unidad. Si nadie lo captura, el calendario se atrasa.',
            },
          ],
          screenshots: [SHOT.calendario],
        },
        {
          title: 'Planes de mantenimiento',
          summary: 'La regla que dice cada cuánto toca servicio.',
          description: [
            'En Mantenimientos, abre «Planes» y toca «Nuevo plan».',
            'Elige el tipo de unidad: el plan se aplica a todas las de ese tipo.',
            'Escribe cada cuántos kilómetros, cada cuántos días, o ambos. Con ambos, cuenta lo que llegue primero.',
            'Marca los servicios que incluye y guarda.',
          ],
          fields: [
            { name: 'Nombre', what: 'Por ejemplo, «Servicio de 10,000 km».', required: true },
            { name: 'Tipo de unidad', what: 'A qué unidades se aplica.', required: true },
            { name: 'Cada cuántos km', what: 'Obligatorio si no pones días.' },
            { name: 'Cada cuántos días', what: 'Obligatorio si no pones kilómetros.' },
            {
              name: 'Generar la orden automáticamente',
              what: 'Vigiliner crea la orden cuando toca; tú solo la apruebas.',
            },
          ],
          businessRules: [
            'La primera fecha y los primeros kilómetros se cuentan desde el día en que creas el plan. Si la unidad ya traía avance, ajusta su último servicio.',
          ],
          screenshots: [SHOT.planes],
        },
        {
          title: 'Refacciones e inventario',
          summary: 'Qué hay en el almacén y qué se está acabando.',
          description: [
            'Entra a Refacciones. Las que tienen menos de su mínimo muestran «Bajo mínimo».',
            'Con «Nueva refacción» das de alta una pieza, con su existencia mínima y su costo de referencia.',
            'Abre los movimientos de una pieza para registrar una entrada, cuando llega, o un ajuste, cuando el conteo no coincide.',
          ],
          tables: [
            {
              title: 'Movimientos del inventario',
              columns: ['Movimiento', 'Cuándo ocurre'],
              rows: [
                { cells: ['Entrada', 'La registras tú cuando llega la pieza.'], tone: 'success' },
                {
                  cells: ['Salida a OT', 'Sola, al agregar la pieza a una orden.'],
                  tone: 'info',
                },
                { cells: ['Devolución', 'Sola, al quitar la pieza de la orden.'], tone: 'info' },
                {
                  cells: ['Ajuste', 'Lo registras tú para corregir. La nota es obligatoria.'],
                  tone: 'warning',
                },
              ],
            },
          ],
          businessRules: [
            'La existencia no se escribe: se calcula con los movimientos.',
            'No puedes agregar a una orden más piezas de las que hay. Verás «Existencia insuficiente».',
          ],
          screenshots: [SHOT.refacciones],
        },
        {
          title: 'Historial de taller de una unidad',
          summary: 'Todo lo que se le ha hecho y cuánto ha costado.',
          description: [
            'En Taller Mecánico, entra a Unidades y toca una.',
            'Se abre en la pestaña «Mantenimiento», con sus órdenes y el costo de las cerradas.',
            'Toca una orden para ver su detalle.',
          ],
          screenshots: [SHOT.historialUnidad],
        },
        {
          title: 'Talleres y proveedores',
          summary: 'Con quién trabajas.',
          description: [
            'Entra a Talleres y proveedores y toca «Nuevo proveedor».',
            'Elige bien el tipo: Taller interno, Taller externo, Refaccionaria o Servicios.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Solo los talleres, internos o externos, aparecen al programar una orden. Si no ves uno en la lista, revisa su tipo aquí.',
            },
          ],
          screenshots: [SHOT.proveedores],
        },
        {
          title: 'Catálogo de servicios',
          summary: 'Las tareas que se repiten, escritas una sola vez.',
          description: [
            'Entra a Catálogo de servicios y toca «Nuevo servicio».',
            'Ponle nombre, categoría y horas estimadas.',
            'Después podrás elegirlo en las órdenes y en los planes de mantenimiento.',
          ],
          screenshots: [SHOT.servicios],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'reportar-falla',
      featuredLabel: 'Reportar una falla',
      title: 'Reportar una falla desde el celular',
      role: 'Conductor',
      summary: 'Sin usuario ni contraseña.',
      steps: [
        {
          title: 'Busca tu unidad',
          description: 'Toca «Reportar una falla» en la página de Vigiliner y escribe su número.',
          screenshot: SHOT.reportar,
        },
        { title: 'Cuenta qué pasa', description: 'Qué se oye, qué se siente y desde cuándo.' },
        { title: 'Envía y guarda tu folio', description: 'Con él te dirán en qué va.' },
      ],
    },
    {
      id: 'reporte-a-orden',
      title: 'Convertir un reporte en orden de trabajo',
      role: 'Monitorista y Admin de empresa',
      summary: 'Del aviso a la reparación.',
      steps: [
        {
          title: 'Abre el reporte',
          description: 'Lee la descripción y mira las fotos.',
          screenshot: SHOT.reportes,
        },
        {
          title: 'Toca «Convertir en orden de trabajo»',
          description: 'Elige la prioridad y marca «Unidad fuera de servicio» si no debe circular.',
        },
        {
          title: 'Toca «Crear orden»',
          description: 'Queda pendiente de aprobación por un administrador.',
        },
      ],
    },
    {
      id: 'falta-refaccion',
      featuredLabel: 'Pedir una refacción',
      title: 'Qué hacer cuando falta una refacción',
      role: 'Admin de empresa',
      summary: 'Detén la orden, pide la pieza y continúa.',
      steps: [
        {
          title: 'Pon la orden en espera',
          description: 'Toca «En espera de refacciones» para que todos sepan por qué se detuvo.',
          screenshot: SHOT.orden,
        },
        {
          title: 'Crea la requisición',
          description: 'En la misma orden, toca «Nueva requisición» y agrega la pieza.',
        },
        {
          title: 'Síguela hasta que llegue',
          description: 'Envíala a aprobación, apruébala, pásala a compras y márcala recibida.',
        },
        {
          title: 'Registra la entrada',
          description: 'En Refacciones. Recibir la requisición no suma la pieza al inventario.',
          screenshot: SHOT.refacciones,
        },
        { title: 'Reanuda la orden', description: 'Agrega la pieza y termina el trabajo.' },
      ],
    },
    {
      id: 'plan-mantenimiento',
      featuredLabel: 'Programar mantenimientos',
      title: 'Programar el mantenimiento de un tipo de unidad',
      role: 'Admin de empresa',
      summary: 'Una sola regla para todas las unidades iguales.',
      steps: [
        {
          title: 'Crea el plan',
          description: 'En Mantenimientos → Planes, toca «Nuevo plan».',
          screenshot: SHOT.planes,
        },
        {
          title: 'Escribe cada cuánto toca',
          description: 'Por kilómetros, por días o por lo que llegue primero.',
        },
        {
          title: 'Ajusta el último servicio',
          description: 'Hazlo en el Calendario, en las unidades que ya traían avance.',
          screenshot: SHOT.calendario,
        },
      ],
    },
  ],
};
