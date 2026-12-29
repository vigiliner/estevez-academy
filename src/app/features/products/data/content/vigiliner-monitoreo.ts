import { DocTable, ManualScreenshot, Product } from '../../../../shared/models/product.model';

/**
 * Monitoreo, el módulo piloto de Vigiliner, tal como funciona hoy en producción.
 * Fuentes: el código de producción (repo `new-vigiliner`, rama `main`, revisado el 2026-12-29), sus
 * especificaciones y las pantallas reales, capturadas en solo lectura con una flota ficticia.
 * Las dudas abiertas para operación están en docs/plan-vigiliner.md.
 */

const VG = 'products/vigiliner/monitoreo';

const SHOT = {
  dashboard: {
    src: `${VG}/admin/01-dashboard.webp`,
    width: 1360,
    height: 900,
    alt: 'Dashboard del Admin de empresa: cinco indicadores arriba, la actividad de la flota por estado y las unidades activas con su velocidad',
    hiDpi: true,
    markers: [
      { x: 50, y: 16.5, w: 96.6, h: 11.6, label: 'Tu flota en cinco números' },
      {
        x: 33.6,
        y: 39.7,
        w: 62,
        h: 15,
        label: 'Cuántas se mueven, cuántas no y cuántas no tienen GPS',
      },
      {
        x: 33.6,
        y: 71.4,
        w: 62,
        h: 37.6,
        label: 'Hasta seis unidades activas, con conductor y velocidad',
      },
      { x: 61.3, y: 29.4, w: 6, h: 3, label: 'Ver mapa: abre el Mapa General' },
    ],
  },
  mapaAdmin: {
    src: `${VG}/admin/02-mapa.webp`,
    width: 1360,
    height: 900,
    alt: 'Mapa General con el panel «Unidades en operación» a la izquierda, las unidades agrupadas en el mapa y los controles abajo a la derecha',
    hiDpi: true,
    markers: [
      { x: 12, y: 10.1, w: 19, h: 4.6, label: 'Busca por unidad, placa o conductor' },
      { x: 23.4, y: 10.1, w: 2.8, h: 4.6, label: 'Más filtros: empresa y tipo de unidad' },
      { x: 13.6, y: 14.9, w: 22.5, h: 3.8, label: 'Todas, Flota vehicular o Equipo menor' },
      { x: 13.7, y: 19.8, w: 21.6, h: 3.4, label: 'Toca un estado para ver solo esas unidades' },
      {
        x: 13.7,
        y: 62.6,
        w: 24.6,
        h: 70.5,
        label: 'La lista: toca una unidad para abrir su detalle',
      },
      {
        x: 97.5,
        y: 85.8,
        w: 3,
        h: 25,
        label: 'Zoom, tráfico, geocercas, seguir unidad y ver toda la flota',
      },
    ],
  },
  unidadesAdmin: {
    src: `${VG}/admin/03-unidades.webp`,
    width: 1360,
    height: 900,
    alt: 'Listado de unidades con kilometraje, vehículo, conductor, estatus operativo y señal GPS',
    hiDpi: true,
    markers: [
      { x: 69.8, y: 4.1, w: 16.8, h: 4, label: 'Pendientes de odómetro' },
      { x: 15.9, y: 13, w: 28.4, h: 4.6, label: 'Busca por placa («patente»), nombre o conductor' },
      { x: 27.6, y: 18, w: 28.8, h: 4.2, label: 'Filtra por estado del GPS' },
      { x: 64.8, y: 58.6, w: 12.4, h: 64.4, label: 'Estatus operativo: se cambia aquí mismo' },
      { x: 84, y: 58.6, w: 9, h: 64.4, label: 'Señal GPS y hace cuánto reportó' },
      { x: 96.4, y: 29, w: 2.8, h: 3.8, label: 'Menú de acciones de la unidad' },
    ],
  },
  detalleUnidad: {
    src: `${VG}/admin/04-detalle-unidad.webp`,
    width: 1360,
    height: 900,
    alt: 'Historial completo de una unidad: sus datos, seis pestañas y las asignaciones de conductor',
    hiDpi: true,
    markers: [
      { x: 89.9, y: 20, w: 14, h: 4.2, label: 'Editar datos generales' },
      {
        x: 37.7,
        y: 29.7,
        w: 72,
        h: 4.4,
        label: 'Seis pestañas: todo lo que le ha pasado a la unidad',
      },
      { x: 51.2, y: 42.4, w: 94.6, h: 14.8, label: 'Quién la trae hoy' },
      { x: 51.2, y: 58.5, w: 94.6, h: 14.8, label: 'Quién la trajo antes y quién lo asignó' },
    ],
  },
  internos: {
    src: `${VG}/admin/05-conductores-internos.webp`,
    width: 1360,
    height: 900,
    alt: 'Conductores internos con proyecto, contacto, licencia, unidad y estado, y el botón para sincronizar con el ERP',
    hiDpi: true,
    markers: [
      { x: 43.4, y: 13, w: 25.6, h: 4.6, label: 'Filtra por estado o por unidad asignada' },
      { x: 73.6, y: 13, w: 22.6, h: 4.4, label: 'Sincronizar con el ERP' },
      { x: 69, y: 51, w: 12.4, h: 62, label: 'Licencia, tipo, entidad y vencimiento' },
      { x: 95.6, y: 24.7, w: 2.6, h: 3.6, label: 'Editar' },
    ],
  },
  externos: {
    src: `${VG}/admin/06-conductores-externos.webp`,
    width: 1360,
    height: 900,
    alt: 'Conductores externos, con el botón Nuevo conductor',
    hiDpi: true,
    markers: [{ x: 91.9, y: 13, w: 13, h: 4.4, label: 'Nuevo conductor' }],
  },
  usuarios: {
    src: `${VG}/admin/07-usuarios.webp`,
    width: 1360,
    height: 900,
    alt: 'Usuarios de la empresa con correo, rol, perfil de acceso, estado e invitación',
    hiDpi: true,
    markers: [
      { x: 92.6, y: 13, w: 11.4, h: 4.4, label: 'Invitar usuario' },
      { x: 46.6, y: 49.7, w: 11.6, h: 55, label: 'El rol: qué puede hacer' },
      { x: 62.8, y: 49.7, w: 15.6, h: 55, label: 'El perfil: qué unidades puede ver' },
      {
        x: 95.5,
        y: 24.4,
        w: 2.6,
        h: 3.8,
        label: 'Editar, reenviar invitación, desactivar o revocar',
      },
    ],
  },
  perfiles: {
    src: `${VG}/admin/08-perfiles-de-acceso.webp`,
    width: 1360,
    height: 900,
    alt: 'Perfiles de acceso en tarjetas: tipos de unidad visibles, cuántos usuarios lo tienen y en qué empresas',
    hiDpi: true,
    markers: [
      { x: 93.2, y: 13, w: 10.4, h: 4.4, label: 'Nuevo perfil' },
      {
        x: 17.4,
        y: 24.9,
        w: 31.6,
        h: 16.4,
        label: 'Un perfil: qué tipos de unidad deja ver y a cuántos usuarios',
      },
    ],
  },
  geocercasAdmin: {
    src: `${VG}/admin/09-geocercas.webp`,
    width: 1360,
    height: 900,
    alt: 'Geocercas: la lista a la izquierda y, en el mapa, las zonas dibujadas y las unidades',
    hiDpi: true,
    markers: [
      { x: 23.3, y: 11.9, w: 7.2, h: 4.2, label: 'Nueva' },
      {
        x: 13.9,
        y: 46.2,
        w: 26.4,
        h: 47,
        label: 'Tus geocercas y cuántas unidades vigila cada una',
      },
      { x: 70.5, y: 48.4, w: 8.4, h: 9.8, label: 'Una zona dibujada en el mapa' },
      { x: 30.5, y: 12.1, w: 3.4, h: 5, label: 'Ocultar o mostrar las unidades' },
      { x: 46.3, y: 35.7, w: 3.2, h: 4.8, label: 'Una unidad: pasa el cursor para ver su nombre' },
    ],
  },
  incidencias: {
    src: `${VG}/admin/10-incidencias.webp`,
    width: 1360,
    height: 900,
    alt: 'Incidencias con fecha, título, tipo, severidad, estado y evidencia',
    hiDpi: true,
  },
  velocidad: {
    src: `${VG}/admin/11-velocidad-y-detencion.webp`,
    width: 1360,
    height: 900,
    alt: 'Reporte de velocidad y detención: indicadores, el recorrido en el mapa con sus paradas y la gráfica de velocidad',
    hiDpi: true,
    markers: [
      { x: 11.1, y: 12.9, w: 19, h: 4.4, label: '1. Elige la unidad' },
      { x: 35.3, y: 12.9, w: 28.4, h: 4.4, label: '2. Elige el periodo' },
      { x: 51.3, y: 12.9, w: 3, h: 4.4, label: 'Actualizar: trae lo más reciente' },
      { x: 49.6, y: 22.4, w: 96, h: 11.6, label: 'El resumen del viaje' },
      {
        x: 25.4,
        y: 58.6,
        w: 47.6,
        h: 57.8,
        label: 'El recorrido: de A a B, con sus paradas numeradas',
      },
      { x: 74.9, y: 46.2, w: 41, h: 2, label: 'Línea roja: el límite de 111 km/h' },
      { x: 92.9, y: 12.9, w: 9.4, h: 4.4, label: 'Exportar PDF' },
    ],
  },
  bitacora: {
    src: `${VG}/admin/12-bitacora.webp`,
    width: 1360,
    height: 900,
    alt: 'Bitácora de hoy: conductor, odómetro anterior, ubicación, hora de desbloqueo, odómetro y estado de cada unidad',
    hiDpi: true,
    markers: [
      { x: 17.4, y: 17.8, w: 28.6, h: 4.2, label: 'Busca por ECO, placa o conductor' },
      { x: 8.6, y: 23.5, w: 11, h: 4.2, label: 'Bloqueado, Desbloqueado o Sin dato' },
      { x: 66.4, y: 56.8, w: 7.6, h: 52.6, label: 'A qué hora se desbloqueó hoy' },
      { x: 89.7, y: 56.8, w: 8.6, h: 52.6, label: 'Cómo está el motor ahora' },
      { x: 92.5, y: 18, w: 10, h: 4.2, label: 'Exportar Excel' },
    ],
  },
  mapaMonitor: {
    src: `${VG}/monitorista/01-mapa.webp`,
    width: 1440,
    height: 900,
    alt: 'Mapa General como lo ve el Monitorista, su pantalla de inicio',
    hiDpi: true,
  },
  unidadesMonitor: {
    src: `${VG}/monitorista/02-unidades.webp`,
    width: 1440,
    height: 900,
    alt: 'Unidades como las ve el Monitorista: su menú a la izquierda y dos iconos de acción en cada fila',
    hiDpi: true,
    markers: [
      { x: 8.9, y: 28, w: 16.4, h: 30, label: 'El menú del Monitorista' },
      { x: 71.4, y: 4.1, w: 15.8, h: 4, label: 'Pendientes de odómetro' },
      { x: 70, y: 58.6, w: 10.4, h: 64.4, label: 'Cambiar el estatus operativo' },
      { x: 95.5, y: 29, w: 5, h: 3.8, label: 'Conductores y Reportar falla' },
    ],
  },
  geocercasMonitor: {
    src: `${VG}/monitorista/03-geocercas.webp`,
    width: 1440,
    height: 900,
    alt: 'Geocercas como las ve el Monitorista',
    hiDpi: true,
  },
  mapaConsulta: {
    src: `${VG}/consulta/01-mapa.webp`,
    width: 1440,
    height: 900,
    alt: 'Mapa General como lo ve un Cliente visualización: es la única opción de su menú',
    hiDpi: true,
  },
} satisfies Record<string, ManualScreenshot>;

const MOVEMENT_STATES: DocTable = {
  title: 'Qué significa cada estado en el detalle de una unidad',
  columns: ['Estado', 'Qué está pasando', 'Qué hacer'],
  rows: [
    { cells: ['En movimiento', 'Va a más de 5 km/h.', 'Nada: va en ruta.'], tone: 'success' },
    {
      cells: [
        'En alto',
        'Se detuvo hace menos de 30 minutos.',
        'Suele ser un semáforo o una entrega.',
      ],
      tone: 'info',
    },
    {
      cells: [
        'Detenida',
        'Lleva 30 minutos o más sin moverse.',
        'Si no debía parar, llama al conductor.',
      ],
      tone: 'warning',
    },
    {
      cells: [
        'Sin posición reciente',
        'Iba en marcha, pero su última posición tiene más de una hora.',
        'El punto del mapa ya no es confiable: solicita la posición o llama al conductor.',
      ],
      tone: 'warning',
    },
    {
      cells: ['Sin GPS', 'No tiene un dispositivo GPS asignado.', 'Pide que le asignen uno.'],
      tone: 'neutral',
    },
  ],
};

const REMOTE_ACTIONS: DocTable = {
  title: 'Las acciones remotas',
  columns: ['Acción', 'Qué hace', 'Qué te pide antes'],
  rows: [
    {
      cells: [
        'Desactivar Unidad',
        'Detiene la unidad de forma remota: bloquea el motor.',
        'Leer la advertencia y escribir CONFIRMAR.',
      ],
      tone: 'danger',
    },
    {
      cells: [
        'Activar Unidad',
        'Reactiva la unidad.',
        'El odómetro del tablero, o tocar «Omitir».',
      ],
      tone: 'success',
    },
    {
      cells: [
        'Activar alarma',
        'Hace sonar la sirena. En los GPS GV55W y GV55N también desbloquea el motor.',
        'Confirmar.',
      ],
      tone: 'warning',
    },
    {
      cells: ['Solicitar posición', 'Le pide al GPS que reporte en ese momento.', 'Confirmar.'],
      tone: 'info',
    },
    { cells: ['Reiniciar dispositivo', 'Reinicia el equipo GPS.', 'Confirmar.'], tone: 'neutral' },
  ],
};

const ENGINE_WARNING =
  'Nunca desactives una unidad en movimiento: detener el motor en marcha puede causar un accidente. Si Vigiliner te avisa que la unidad va circulando, cancela, llama al conductor y espera a que se estacione.';

const ALARM_WARNING =
  'No uses la alarma en una unidad que deba seguir bloqueada. En los GPS GV55W y GV55N, la misma orden desbloquea el motor: la unidad deja de estar «Bloqueada» y se puede volver a encender.';

const NO_CONFIRMATION =
  '«Confirmado» quiere decir que el GPS respondió a la orden. Si en 3 minutos no responde, queda «Sin confirmar»: puede que la haya cumplido o que no, así que comprueba el estado de la unidad antes de repetirla.';

const ODOMETER_FIELDS = [
  {
    name: 'Odómetro actual (km)',
    what: 'Los kilómetros del tablero, sin decimales. No puede ser menor al último registrado.',
    required: true,
  },
  {
    name: 'Fecha y hora de la foto',
    what: 'Cuándo se tomó la lectura, en hora de la Ciudad de México. No puede ser una fecha futura.',
    required: true,
  },
] as const;

export const VIGILINER_MONITOREO: Product = {
  slug: 'vigiliner-monitoreo',
  familySlug: 'vigiliner',
  moduleName: 'Monitoreo',
  moduleSummary:
    'El mapa en vivo de la flota, unidades, conductores, geocercas, incidencias y reportes de velocidad y recorrido.',
  moduleIcon: 'map-pin',
  moduleStage: 'En ruta',
  moduleStory: {
    time: '08:00',
    title: 'Sale a ruta',
    text: 'La unidad EJ-101 arranca con su conductor. El monitorista la ve moverse en el mapa: por dónde va, a qué velocidad y dónde se detiene.',
  },
  name: 'Vigiliner · Monitoreo',
  shortDescription:
    'Rastreo GPS de flotillas en tiempo real: mapa, unidades, conductores, geocercas, incidencias y reportes.',
  status: 'disponible',
  iconUrl: 'products/vigiliner-icon.webp',
  logoUrl: 'products/vigiliner.webp',
  logoWidth: 333,
  logoHeight: 351,
  functionalDoc: [
    {
      title: '¿Qué es Monitoreo?',
      summary: 'Es la ventana para saber, en este momento, dónde está cada unidad y cómo va.',
      paragraphs: [
        'Cada unidad lleva un dispositivo GPS que manda su posición, su velocidad y el estado del motor. Vigiliner lo muestra en un mapa que se actualiza solo y lo guarda para consultarlo después en los reportes.',
        'Desde aquí también se administra lo que rodea a la flota: quién maneja cada unidad, qué zonas se vigilan, qué incidentes ocurrieron y quién puede entrar.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'Son las 8:00. La unidad EJ-101 sale del patio y aparece en verde en el mapa. A las 9:10 se queda detenida más de media hora; el monitorista lo nota, llama al conductor y resulta que está descargando.',
        },
      ],
    },
    {
      title: 'Quién usa Monitoreo',
      summary: 'Lo que ves depende de tu rol: el menú solo muestra lo que puedes usar.',
      items: [
        'Admin de empresa: administra la flota, los conductores, los usuarios y los accesos de su empresa.',
        'Monitorista: vigila la flota en el mapa, envía acciones remotas, asigna conductores y consulta reportes.',
        'Cliente visualización: solo mira el mapa. No cambia nada ni envía acciones.',
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Tu rol aparece como una etiqueta en la parte de arriba de cada pantalla, junto a tu nombre.',
        },
      ],
    },
    {
      title: 'Los tres estados de una unidad',
      summary: 'Verde se mueve, ámbar está quieta y gris no tiene GPS.',
      tables: [
        {
          title: 'Estado GPS en el mapa y en Unidades',
          columns: ['Estado', 'Qué significa'],
          rows: [
            {
              cells: ['Activa', 'Su último reporte dice que va a más de 3 km/h.'],
              tone: 'success',
            },
            {
              cells: ['Inactiva', 'Tiene GPS, pero está quieta. También puede estar bloqueada.'],
              tone: 'warning',
            },
            {
              cells: [
                'Sin GPS',
                'No tiene un dispositivo GPS asignado. En el Dashboard se llama «Offline».',
              ],
              tone: 'neutral',
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'warning',
          text: '«Nunca ha reportado» no es lo mismo que «Sin GPS»: la unidad sí tiene un equipo asignado, pero todavía no ha mandado ningún dato.',
        },
        {
          kind: 'tip',
          text: 'Al tocar una unidad en el mapa verás un estado más preciso, como «En alto» o «Detenida». Están explicados en el paso Mapa General de tu rol.',
        },
      ],
    },
    {
      title: 'Dos avisos de velocidad distintos',
      summary: 'El mapa avisa desde 80 km/h; el reporte marca el límite en 111 km/h.',
      paragraphs: [
        'En el Mapa General, una unidad que pasa de 80 km/h muestra su velocidad en rojo y la etiqueta «Exceso de velocidad». Es un aviso temprano para quien está mirando.',
        'En el reporte de Velocidad y detención, la línea roja está en 111 km/h. Por eso una unidad puede salir en rojo en el mapa y no pasar el límite en el reporte.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Cómo llegan los datos',
      paragraphs: [
        'El GPS de cada unidad manda sus reportes al servidor de Vigiliner, que los guarda y actualiza la última posición, velocidad y estado de la unidad. El mapa recibe esos cambios al momento, sin recargar la página.',
        'Una unidad pasa a «Activa» con más de 3 km/h en su último reporte. Una posición de más de una hora se considera vencida y deja de contar como activa en el mapa.',
      ],
    },
    {
      title: 'Permisos por empresa y por rol',
      paragraphs: [
        'Cada empresa ve solo su información. La regla se aplica en la base de datos, no solo en la pantalla. Si alguien abre una dirección que no le toca, no recibe los datos.',
        'Una persona puede pertenecer a más de una empresa, y una unidad puede ser propiedad de una empresa y operarla otra. En esos casos aparece la columna «Empresa».',
      ],
    },
    {
      title: 'Acciones remotas',
      paragraphs: [
        'Una acción remota viaja como SMS a la línea del GPS. Vigiliner espera hasta 3 minutos a que el GPS la confirme. Si no llega respuesta, la acción queda como «Sin confirmar».',
        'En los GPS GV55W y GV55N, la alarma y el bloqueo usan la misma salida del equipo. Por eso, al confirmarse «Activar alarma», la unidad deja de estar «Bloqueada».',
      ],
    },
    {
      title: 'Nada se borra de verdad',
      paragraphs: [
        'Al eliminar una geocerca, una incidencia, un conductor o un perfil, deja de verse en los listados, pero su historial se conserva.',
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Admin de empresa', 'Monitorista', 'Cliente visualización'],
    rows: [
      { capability: 'Dashboard', values: ['Sí', '—', '—'] },
      { capability: 'Mapa General', values: ['Sí', 'Sí', 'Solo lectura'] },
      { capability: 'Acciones remotas al GPS', values: ['Sí', 'Sí', '—'] },
      { capability: 'Unidades', values: ['Editar datos generales', 'Consultar', '—'] },
      { capability: 'Cambiar el estatus operativo', values: ['Sí', 'Sí', '—'] },
      { capability: 'Asignar conductores a una unidad', values: ['Sí', 'Sí', '—'] },
      { capability: 'Capturar el odómetro', values: ['Sí', 'Sí', '—'] },
      { capability: 'Conductores', values: ['Sí', '—', '—'] },
      { capability: 'Usuarios y perfiles de acceso', values: ['Sí', '—', '—'] },
      { capability: 'Geocercas', values: ['Sí', 'Sí', '—'] },
      { capability: 'Incidencias', values: ['Sí', '—', '—'] },
      { capability: 'Velocidad y detención', values: ['Sí', 'Sí', '—'] },
      { capability: 'Bitácora', values: ['Sí', 'Sí', '—'] },
      { capability: 'Mi perfil', values: ['Sí', 'Sí', 'Sí'] },
    ],
  },
  manualCommonSteps: [
    {
      title: 'Mi perfil',
      summary: 'Tu foto, tu nombre, tu teléfono y tu contraseña.',
      description: [
        'Toca tu nombre o tu foto, arriba a la derecha.',
        'En «General» cambias tu foto, tu nombre y tu teléfono, y guardas con «Guardar cambios». El correo no se edita ahí: pídele el cambio a tu administrador.',
        'En «Seguridad» cambias tu contraseña o cierras tu sesión en todos los dispositivos.',
      ],
      fields: [
        {
          name: 'Contraseña actual',
          what: 'La que usas hoy. Sin ella no se puede cambiar.',
          required: true,
        },
        { name: 'Nueva contraseña', what: 'La contraseña que quieres usar.', required: true },
        { name: 'Confirmar nueva contraseña', what: 'La misma, escrita otra vez.', required: true },
      ],
      callouts: [
        {
          kind: 'warning',
          text: '«Cerrar todas las sesiones» también cierra la que estás usando: tendrás que iniciar sesión de nuevo.',
        },
      ],
    },
  ],
  userManual: [
    {
      id: 'company-admin',
      name: 'Admin de empresa',
      summary:
        'Administras la flota de tu empresa: las unidades, quién las maneja, quién puede entrar a Vigiliner y qué puede ver.',
      steps: [
        {
          title: 'Dashboard',
          summary: 'Tu flota de un vistazo, al iniciar el día.',
          description: [
            'Es la primera pantalla al entrar. Arriba están los indicadores; abajo, cuántas unidades se mueven, cuántas están quietas y cuántas no tienen GPS.',
            'En «Unidades activas» aparecen hasta seis, con su conductor, su velocidad y hace cuánto reportaron.',
            'Toca «Ver mapa» para ir al Mapa General.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: '«Km hoy (est.)» es una estimación rápida con la velocidad de este momento, no los kilómetros recorridos. Para el dato real de una unidad usa el reporte Velocidad y detención.',
            },
          ],
          screenshots: [SHOT.dashboard],
        },
        {
          title: 'Mapa General',
          summary: 'Dónde está cada unidad, ahora mismo.',
          description: [
            'El mapa se actualiza solo. Cada unidad es un punto: verde si se mueve y ámbar si está quieta. Un círculo con un número agrupa varias unidades cercanas; acércate para separarlas.',
            'En el panel «Unidades en operación» busca por unidad, placa o conductor, o toca un estado para ver solo esas. El mapa muestra lo mismo que la lista.',
            'Toca una unidad, en la lista o en el mapa, para abrir su detalle: velocidad, odómetro, batería, conductores, dirección aproximada y vista de calle.',
            'Con los controles de la derecha puedes acercar, mostrar el tráfico o las geocercas, seguir a la unidad elegida y volver a ver toda la flota.',
          ],
          tables: [MOVEMENT_STATES],
          callouts: [
            {
              kind: 'tip',
              text: 'Al elegir «Inactivas» puedes separar las «Bloqueadas» de las «Sin bloqueo» y ordenarlas por tiempo detenidas.',
            },
          ],
          businessRules: [
            'Una unidad a más de 80 km/h muestra su velocidad en rojo.',
            'El odómetro del detalle es el último capturado más lo recorrido según el GPS desde entonces. Si dice «Sin calibrar», falta una captura.',
          ],
          screenshots: [SHOT.mapaAdmin],
        },
        {
          title: 'Acciones remotas',
          summary: 'Órdenes que viajan al GPS de una unidad real. Úsalas con cuidado.',
          description: [
            'En el Mapa General, toca la unidad y baja hasta «Acciones remotas».',
            'Elige la acción, lee el mensaje y confirma. Mientras se envía, el botón queda bloqueado.',
            'Para «Desactivar Unidad», toca «Continuar» y escribe CONFIRMAR. No se puede pegar: hay que escribirla, para que nadie detenga un motor por accidente.',
            'Para «Activar Unidad», captura el odómetro del tablero. Si no lo tienes, toca «Omitir»: la unidad se activa igual y queda en «Pendientes de odómetro».',
            'Revisa el resultado en «Historial de comandos», al final del mismo panel.',
          ],
          fields: ODOMETER_FIELDS,
          tables: [REMOTE_ACTIONS],
          callouts: [
            { kind: 'warning', text: ENGINE_WARNING },
            { kind: 'warning', text: ALARM_WARNING },
            { kind: 'tip', text: NO_CONFIRMATION },
          ],
          practice: 'fleet-map',
        },
        {
          title: 'Unidades',
          summary: 'La lista de tu flota, con su conductor, su estatus y su señal.',
          description: [
            'Busca por placa (en la pantalla dice «Patente»), nombre o conductor. También puedes filtrar por categoría, estado del GPS, tipo y estatus.',
            'Para cambiar el estatus operativo, toca su etiqueta en la fila y elige otro. Se guarda en ese momento.',
            'En el menú de los tres puntos están «Ver información general», «Asignar conductores» (o «Gestionar conductores», si ya tiene) y «Reportar falla».',
            'Con «Exportar» descargas la lista.',
          ],
          tables: [
            {
              title: 'El estatus operativo y el conductor',
              columns: ['Estatus', 'Qué pasa con el conductor'],
              rows: [
                {
                  cells: [
                    'Asignado',
                    'Se pone solo al asignar un conductor a una unidad disponible. No se puede elegir sin conductor.',
                  ],
                  tone: 'info',
                },
                {
                  cells: [
                    'En mantenimiento, En reparación, Siniestrada, Rentada, Programado, En servicio o No en control vehicular',
                    'Conserva a su conductor.',
                  ],
                  tone: 'warning',
                },
                {
                  cells: [
                    'Disponible, Disponible foráneo, Vendida, Baja administrativa o Pérdida total',
                    'Libera a sus conductores. Vigiliner te pide confirmar antes.',
                  ],
                  tone: 'neutral',
                },
              ],
            },
          ],
          businessRules: [
            'Solo cambias el estatus de las unidades de tu empresa. En una unidad prestada por otra empresa, la etiqueta es de solo lectura.',
          ],
          screenshots: [SHOT.unidadesAdmin],
        },
        {
          title: 'Historial de una unidad',
          summary: 'Todo lo que le ha pasado a una unidad, en un solo lugar.',
          description: [
            'En Unidades, toca la fila de la unidad.',
            'Recorre las pestañas: Conductores, Mantenimiento, Incidencias y Siniestros, Combustible, Trámites Vehiculares e Historial de cambios.',
            'Con «Editar datos generales» corriges los datos de la unidad.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: '¿Alguien cambió un dato y no sabes quién? «Historial de cambios» lo dice.',
            },
          ],
          screenshots: [SHOT.detalleUnidad],
        },
        {
          title: 'Pendientes de odómetro',
          summary: 'Las unidades a las que les falta una lectura del tablero.',
          description: [
            'En Unidades, toca «Pendientes de odómetro». El número dice cuántas faltan.',
            'Busca la unidad, tócala y captura el odómetro.',
            'Al guardar, la unidad sale de la lista.',
          ],
          fields: ODOMETER_FIELDS,
          tables: [
            {
              title: 'Por qué aparece una unidad',
              columns: ['Motivo', 'Qué pasó'],
              rows: [
                {
                  cells: ['Omitida', 'Se activó de forma remota sin capturar el odómetro.'],
                  tone: 'warning',
                },
                {
                  cells: [
                    'Sin calibrar',
                    'El GPS reporta kilómetros, pero no hay una captura para compararlos.',
                  ],
                  tone: 'info',
                },
                {
                  cells: [
                    'GPS reiniciado',
                    'El contador del GPS volvió a empezar desde la última captura.',
                  ],
                  tone: 'info',
                },
              ],
            },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Si ves «No puede ser menor al último registrado», revisa el número en la foto: casi siempre falta o sobra un dígito.',
            },
          ],
        },
        {
          title: 'Conductores internos',
          summary: 'Los choferes que son empleados. Sus datos vienen del ERP.',
          description: [
            'Entra a Conductores → Internos.',
            'Los internos no se dan de alta a mano: toca «Sincronizar con el ERP» para traer los cambios de tu empresa.',
            'En el menú de los tres puntos, «Editar» abre su ficha para ver sus datos y asignarle una unidad.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Si un dato está mal, corrígelo en el ERP y sincroniza. Así queda bien en los dos sistemas.',
            },
          ],
          businessRules: [
            'Un conductor interno no se desactiva ni se elimina desde Vigiliner: se gestiona en el ERP.',
          ],
          screenshots: [SHOT.internos],
        },
        {
          title: 'Conductores externos',
          summary: 'Los choferes de terceros o subcontratados. Estos sí se capturan aquí.',
          description: [
            'Entra a Conductores → Externos y toca «Nuevo conductor».',
            'Llena sus datos y su licencia, y guarda.',
            'Desde el menú de los tres puntos puedes editarlo, desactivarlo o eliminarlo.',
          ],
          fields: [
            { name: 'Nombre completo', what: 'Como aparece en su licencia.', required: true },
            { name: 'Teléfono', what: 'Un número donde localizarlo.' },
            { name: 'Email', what: 'Su correo.' },
            { name: 'Licencia', what: 'El número de la licencia.' },
            { name: 'Tipo de licencia', what: 'Por ejemplo A, B1 o E.' },
            { name: 'Entidad', what: 'El estado que la emitió, o Federal.' },
            {
              name: 'Vencimiento',
              what: 'Cuándo vence. Si es permanente, márcala como tal y no pide fecha.',
            },
            { name: 'Notas', what: 'Lo que quieras recordar.' },
          ],
          businessRules: [
            'No se puede eliminar a un conductor que tiene una unidad asignada: primero quítasela.',
          ],
          screenshots: [SHOT.externos],
        },
        {
          title: 'Usuarios',
          summary: 'Quién entra a Vigiliner y qué puede hacer.',
          description: [
            'Toca «Invitar usuario», escribe su nombre y su correo, y elige su rol.',
            'La persona recibe un correo para crear su propia contraseña.',
            'La columna «Invitación» dice si ya la aceptó. Si no le llegó, reenvíala desde el menú de los tres puntos.',
          ],
          fields: [
            { name: 'Nombre completo', what: 'El nombre de la persona.' },
            { name: 'Email', what: 'El correo con el que va a entrar.', required: true },
            {
              name: 'Rol',
              what: 'Admin de empresa, Monitorista o Cliente visualización.',
              required: true,
            },
            { name: 'Empresa', what: 'La empresa a la que pertenece.', required: true },
          ],
          tables: [
            {
              title: 'Quitar el acceso',
              columns: ['Opción', 'Qué pasa', 'Cuándo usarla'],
              rows: [
                {
                  cells: [
                    'Desactivar acceso',
                    'No puede entrar hasta que lo actives otra vez.',
                    'Vacaciones, una licencia o una duda.',
                  ],
                  tone: 'warning',
                },
                {
                  cells: [
                    'Revocar acceso',
                    'Se eliminan su perfil y sus roles.',
                    'La persona ya no trabaja contigo.',
                  ],
                  tone: 'danger',
                },
              ],
            },
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Con «Asignar unidades visibles» puedes dejar que un Monitorista o un Cliente visualización vea solo ciertas unidades, o todas menos algunas.',
            },
          ],
          businessRules: ['No puedes desactivarte ni revocarte a ti mismo.'],
          screenshots: [SHOT.usuarios],
        },
        {
          title: 'Perfiles de acceso',
          summary: 'Deciden qué tipos de unidad ve un usuario.',
          description: [
            'Toca «Nuevo perfil», ponle un nombre y elige las empresas donde aplica.',
            'Marca los tipos de unidad que se podrán ver y guarda.',
            'Después, en Usuarios, edita a la persona y asígnale el perfil.',
          ],
          fields: [
            {
              name: 'Nombre',
              what: 'Uno que diga para quién es. Por ejemplo, «Técnicos de fibra».',
              required: true,
            },
            { name: 'Empresas', what: 'Dónde aplica. Al menos una.', required: true },
            {
              name: 'Tipos de unidad visibles',
              what: 'Lo que esa persona podrá ver. Al menos uno.',
              required: true,
            },
          ],
          callouts: [
            {
              kind: 'example',
              text: 'Quien cuida las camionetas no necesita ver el equipo de medición. Crea un perfil que solo incluya la flota vehicular y asígnaselo.',
            },
          ],
          businessRules: [
            'Solo limita a Monitoristas y Clientes visualización. Sin perfil, ven todas las unidades de su empresa.',
          ],
          screenshots: [SHOT.perfiles],
        },
        {
          title: 'Geocercas',
          summary: 'Zonas dibujadas en el mapa: el patio, una obra, un cliente.',
          description: [
            'Toca «Nueva» y dibuja la zona en el mapa, punto por punto. Necesita al menos tres.',
            'Ponle nombre y color, y guarda.',
            'Abre la geocerca y elige qué unidades vigila.',
            'El mapa también muestra tus unidades en vivo, para trazar la zona donde de verdad trabajan. Pasa el cursor sobre una para ver su nombre. Con el botón del camión las ocultas o las vuelves a mostrar.',
            'Para corregir la forma, edítala y arrastra sus puntos. Un clic en un punto intermedio agrega otro; un clic derecho sobre uno lo quita.',
          ],
          fields: [
            { name: 'Nombre', what: 'Cómo se conoce el lugar.', required: true },
            { name: 'Descripción', what: 'Un detalle que ayude a reconocerlo.' },
            { name: 'Color', what: 'Con el que se dibuja en el mapa.' },
          ],
          businessRules: [
            'Al eliminar una geocerca deja de verse, pero un Super Administrador puede restaurarla.',
          ],
          screenshots: [SHOT.geocercasAdmin],
        },
        {
          title: 'Incidencias',
          summary: 'El registro de lo que salió mal: un choque, una falla, un robo.',
          description: [
            'Toca «Registrar incidencia» y llena el formulario.',
            'Cuando haya avances, ábrela y cambia su estado.',
            'Una vez registrada, ábrela otra vez para subir fotos o archivos como evidencia.',
          ],
          fields: [
            {
              name: 'Título',
              what: 'Una frase corta: «Golpe leve en estacionamiento».',
              required: true,
            },
            { name: 'Tipo', what: 'Siniestro, Exceso de velocidad, Falla mecánica, Robo u Otro.' },
            { name: 'Severidad', what: 'Baja, Media, Alta o Crítica.' },
            { name: 'Unidad y Conductor', what: 'A quién le pasó, si aplica.' },
            { name: 'Descripción', what: 'Qué ocurrió, dónde y quién estaba.' },
          ],
          tables: [
            {
              title: 'Estados de una incidencia',
              columns: ['Estado', 'Qué significa'],
              rows: [
                { cells: ['Abierta', 'Se registró y nadie la ha atendido.'], tone: 'danger' },
                { cells: ['En proceso', 'Alguien la está resolviendo.'], tone: 'warning' },
                { cells: ['Cerrada', 'Quedó resuelta.'], tone: 'success' },
              ],
            },
          ],
          screenshots: [SHOT.incidencias],
        },
        {
          title: 'Velocidad y detención',
          summary: 'El viaje de una unidad: por dónde fue, qué tan rápido y dónde paró.',
          description: [
            'Entra a Reportes → Velocidad y detención.',
            'Elige la unidad y el periodo: 3 h, 24 h, 7 días, 1 mes o uno personalizado de hasta 30 días.',
            'El reporte aparece solo y se actualiza cada vez que cambias la unidad o el periodo. Para traer lo más reciente, toca el botón de actualizar.',
            'Lee el resumen, sigue el recorrido en el mapa y arrastra sobre la gráfica para acercar un tramo.',
            'En «Detalle de paradas» está la hora, la dirección y la duración de cada una.',
            'Descárgalo con «Exportar PDF».',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Enciende «Comandos de apagado» para ver en la gráfica en qué momento se desactivó la unidad y quién lo hizo.',
            },
          ],
          businessRules: ['La línea roja marca 111 km/h. Lo que la supera se dibuja en rojo.'],
          screenshots: [SHOT.velocidad],
        },
        {
          title: 'Bitácora',
          summary: 'A qué hora se desbloqueó hoy cada unidad y cómo está ahora.',
          description: [
            'Entra a Reportes → Bitácora. Siempre muestra el día de hoy.',
            'Primero salen las unidades que se desbloquearon más temprano.',
            'Filtra por estado para ver, por ejemplo, solo las bloqueadas.',
            'Toca el botón de actualizar para traer lo más reciente: esta pantalla no se actualiza sola.',
            'Con «Exportar Excel» te llevas la bitácora del día.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'El odómetro de la Bitácora es el del GPS, sin calibrar. Puede no coincidir con el del tablero.',
            },
          ],
          screenshots: [SHOT.bitacora],
        },
      ],
    },
    {
      id: 'monitor',
      name: 'Monitorista',
      summary:
        'Vigilas la flota: ves dónde está cada unidad, actúas cuando algo no va bien y dejas todo registrado.',
      steps: [
        {
          title: 'Mapa General',
          summary: 'Tu pantalla de inicio: la flota en vivo.',
          description: [
            'Al entrar a Vigiliner llegas directo al mapa.',
            'Empieza por los contadores: toca «Inactivas» para revisar qué unidades están quietas y desde cuándo.',
            'Toca una unidad para ver su velocidad, su dirección aproximada, sus conductores y la vista de calle.',
            'Si necesitas acompañarla, usa «Seguir unidad» y el mapa se moverá con ella.',
          ],
          tables: [MOVEMENT_STATES],
          callouts: [
            {
              kind: 'example',
              text: 'EJ-104 lleva 45 minutos detenida en carretera. Abres su detalle, ves la vista de calle, llamas al conductor y te dice que se ponchó una llanta: usas «Reportar falla» en Unidades.',
            },
          ],
          businessRules: [
            'Ves las unidades de tu empresa. Si tu administrador te puso un perfil de acceso o una lista de unidades, solo ves esas.',
          ],
          screenshots: [SHOT.mapaMonitor],
        },
        {
          title: 'Acciones remotas',
          summary: 'Cómo detener o reactivar una unidad de forma segura.',
          description: [
            'Toca la unidad en el mapa y confirma que es la correcta: revisa número, placa y conductor.',
            'Mira su velocidad. Si se está moviendo, no la desactives.',
            'Baja a «Acciones remotas» y elige la acción.',
            'Para desactivar, toca «Continuar» y escribe CONFIRMAR. Para activar, captura el odómetro o toca «Omitir».',
            'Espera el resultado en «Historial de comandos», donde también queda tu nombre.',
          ],
          tables: [REMOTE_ACTIONS],
          callouts: [
            { kind: 'warning', text: ENGINE_WARNING },
            { kind: 'warning', text: ALARM_WARNING },
            { kind: 'tip', text: NO_CONFIRMATION },
          ],
          practice: 'fleet-map',
        },
        {
          title: 'Unidades',
          summary: 'Asigna conductores, cambia el estatus y reporta fallas.',
          description: [
            'Busca la unidad. Al final de cada fila tienes dos iconos: conductores y «Reportar falla».',
            'Con el primero eliges al conductor titular y, si hace falta, al suplente. El suplente es para emergencias.',
            'Con «Reportar falla» avisas al taller. Le das seguimiento en «Reportes de taller».',
            'Para cambiar el estatus operativo, toca su etiqueta y elige otro.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Algunos estatus, como «Disponible» o «Vendida», liberan al conductor. Vigiliner te lo avisa antes de guardar.',
            },
          ],
          screenshots: [SHOT.unidadesMonitor],
        },
        {
          title: 'Pendientes de odómetro',
          summary: 'Captura las lecturas que quedaron pendientes.',
          description: [
            'En Unidades, toca «Pendientes de odómetro».',
            'Elige la unidad, escribe los kilómetros del tablero y la hora de la foto, y guarda.',
          ],
          fields: ODOMETER_FIELDS,
        },
        {
          title: 'Geocercas',
          summary: 'Consulta y dibuja las zonas que se vigilan.',
          description: [
            'La lista muestra cada geocerca y cuántas unidades vigila. Toca una para verla en el mapa.',
            'Con «Nueva» dibujas otra: marca al menos tres puntos, ponle nombre y guarda.',
            'Las unidades del mapa son solo de referencia: pasa el cursor sobre una para ver su nombre. Con el botón del camión las ocultas o las vuelves a mostrar.',
          ],
          screenshots: [SHOT.geocercasMonitor],
        },
        {
          title: 'Reportes',
          summary: 'Lo que pasó en un viaje y lo que pasó hoy.',
          description: [
            'Velocidad y detención: elige una unidad y un periodo de hasta 30 días; el reporte se actualiza solo. Muestra el recorrido, las paradas y la velocidad, y se exporta a PDF.',
            'Bitácora: a qué hora se desbloqueó hoy cada unidad, dónde está y si ahora está bloqueada. Se exporta a Excel.',
          ],
          screenshots: [SHOT.velocidad, SHOT.bitacora],
        },
      ],
    },
    {
      id: 'viewer',
      name: 'Cliente visualización',
      summary:
        'Miras dónde están las unidades. No cambias nada, así que puedes explorar con confianza.',
      steps: [
        {
          title: 'Mapa General',
          summary: 'La flota en vivo, solo para consultar.',
          description: [
            'Al entrar llegas directo al mapa, que es tu única pantalla.',
            'Busca una unidad por número, placa o conductor, o toca un estado para filtrar.',
            'Toca la unidad para ver su velocidad, su dirección aproximada, sus conductores y la vista de calle.',
          ],
          tables: [MOVEMENT_STATES],
          businessRules: [
            'No verás las acciones remotas ni el botón para asignar conductores: tu rol es de solo lectura.',
          ],
          screenshots: [SHOT.mapaConsulta],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'encontrar-unidad',
      featuredLabel: 'Encontrar una unidad',
      title: 'Encontrar una unidad en el mapa',
      role: 'Todos los roles',
      summary: 'Llega a la unidad que buscas en segundos.',
      steps: [
        {
          title: 'Abre el Mapa General',
          description: 'Está en el menú, en Principal.',
          screenshot: SHOT.mapaAdmin,
        },
        { title: 'Búscala', description: 'Escribe su número, su placa o el nombre del conductor.' },
        {
          title: 'Tócala',
          description:
            'El mapa se acerca y se abre su detalle. Usa «Seguir unidad» para no perderla de vista.',
        },
      ],
    },
    {
      id: 'unidad-no-aparece',
      featuredLabel: 'No veo una unidad en el mapa',
      title: 'Qué hacer si una unidad no aparece en el mapa',
      role: 'Todos los roles',
      summary: 'Casi siempre es un filtro. Revísalo en este orden.',
      steps: [
        {
          title: 'Toca «Todas»',
          description:
            'El mapa abre en «Flota vehicular». El equipo menor, como una empalmadora, solo aparece en «Todas» o en «Equipo menor».',
          screenshot: SHOT.mapaAdmin,
        },
        {
          title: 'Quita los demás filtros',
          description: 'Borra la búsqueda y revisa el estado, la empresa y el tipo de unidad.',
        },
        {
          title: 'Mira su estado en la lista',
          description:
            '«Sin GPS»: no tiene equipo. «Nunca ha reportado»: lo tiene, pero todavía no manda datos.',
        },
        {
          title: 'Si tampoco está en la lista, pregunta por tu acceso',
          description:
            'Un perfil de acceso o una lista de unidades puede ocultártela. Tu administrador lo revisa en Usuarios.',
        },
      ],
    },
    {
      id: 'desactivar-unidad',
      featuredLabel: 'Desactivar una unidad',
      title: 'Desactivar una unidad de forma segura',
      role: 'Admin de empresa y Monitorista',
      summary: 'Los cuatro pasos para bloquear el motor sin poner en riesgo a nadie.',
      steps: [
        {
          title: 'Confirma que es la unidad correcta',
          description: 'Compara número, placa y conductor en el detalle.',
        },
        {
          title: 'Verifica que esté detenida',
          description: 'La velocidad debe ser 0 km/h y la señal, reciente. Si se mueve, espera.',
        },
        {
          title: 'Escribe CONFIRMAR',
          description:
            'Toca «Desactivar Unidad», lee la advertencia, toca «Continuar» y escribe la palabra.',
        },
        {
          title: 'Comprueba el resultado',
          description:
            'Cuando el GPS lo confirme aparecerá «Motor bloqueado». Si pasan 3 minutos sin confirmación, no des por hecho que se detuvo.',
        },
      ],
    },
    {
      id: 'alta-conductor',
      featuredLabel: 'Dar de alta un conductor',
      title: 'Dar de alta un conductor externo',
      role: 'Admin de empresa',
      summary: 'Para choferes de terceros. Los internos llegan desde el ERP.',
      steps: [
        {
          title: 'Entra a Conductores → Externos',
          description: 'Toca «Nuevo conductor».',
          screenshot: SHOT.externos,
        },
        {
          title: 'Llena sus datos',
          description:
            'Solo el nombre es obligatorio, pero la licencia y su vencimiento te ayudarán después.',
        },
        {
          title: 'Guarda y asígnale una unidad',
          description: 'Hazlo desde su ficha o desde Unidades.',
        },
      ],
    },
    {
      id: 'alta-geocerca',
      featuredLabel: 'Crear una geocerca',
      title: 'Crear una geocerca',
      role: 'Admin de empresa y Monitorista',
      summary: 'Dibuja una zona y elige qué unidades vigila.',
      steps: [
        {
          title: 'Toca «Nueva»',
          description: 'En Geocercas, arriba de la lista.',
          screenshot: SHOT.geocercasAdmin,
        },
        {
          title: 'Dibuja la zona',
          description: 'Marca al menos tres puntos en el mapa, ponle nombre y color, y guarda.',
        },
        {
          title: 'Elige las unidades',
          description: 'Abre la geocerca y asigna las que quieras vigilar.',
        },
      ],
    },
    {
      id: 'alta-usuario',
      title: 'Invitar a un usuario',
      role: 'Admin de empresa',
      summary: 'Dale acceso a alguien de tu equipo.',
      steps: [
        {
          title: 'Toca «Invitar usuario»',
          description: 'En Usuarios, arriba a la derecha.',
          screenshot: SHOT.usuarios,
        },
        {
          title: 'Elige su rol',
          description: 'Monitorista para operar, Cliente visualización para solo mirar.',
        },
        {
          title: 'Envía la invitación',
          description:
            'Le llega un correo para crear su contraseña. Si no lo encuentra, reenvíalo desde el menú de su fila.',
        },
      ],
    },
    {
      id: 'alta-incidencia',
      featuredLabel: 'Registrar una incidencia',
      title: 'Registrar una incidencia',
      role: 'Admin de empresa',
      summary: 'Deja constancia de lo que pasó, con evidencia.',
      steps: [
        {
          title: 'Toca «Registrar incidencia»',
          description: 'En Incidencias, arriba a la derecha.',
          screenshot: SHOT.incidencias,
        },
        {
          title: 'Describe qué pasó',
          description: 'El título es obligatorio. Agrega tipo, severidad, unidad y conductor.',
        },
        {
          title: 'Sube la evidencia',
          description: 'Guarda, vuelve a abrirla y toca «Subir archivo».',
        },
      ],
    },
  ],
};
