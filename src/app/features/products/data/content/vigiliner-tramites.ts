import { DocTable, Product } from '../../../../shared/models/product.model';

/**
 * Trámites Vehiculares de Vigiliner, tal como funciona hoy en producción.
 * Fuentes: el código de producción (repo `new-vigiliner`, rama `main`, revisado el 2026-12-28), sus
 * especificaciones y las pantallas reales, capturadas en solo lectura con trámites ficticios
 * (scripts/capture/vigiliner/demo-tramites.mjs).
 */

const VG = 'products/vigiliner/tramites';

const SHOT = {
  dashboard: {
    src: `${VG}/admin/01-dashboard.webp`,
    width: 1360,
    height: 1240,
    alt: 'Dashboard de Trámites: seis tarjetas de pendientes, los pendientes por categoría, el cumplimiento y el gasto por mes y por categoría',
    hiDpi: true,
    markers: [
      {
        x: 50.0,
        y: 18.1,
        w: 97.4,
        h: 11.7,
        label: 'Lo que espera por ti: toca una tarjeta para ir a su lista',
      },
      { x: 33.6, y: 35.9, w: 64.6, h: 21.9, label: 'En qué categoría están los pendientes' },
      {
        x: 82.8,
        y: 30.2,
        w: 31.8,
        h: 10.5,
        label: 'Qué parte de los trámites requeridos está al corriente',
      },
      {
        x: 50.0,
        y: 71.1,
        w: 97.4,
        h: 46.5,
        label: 'Cuánto se ha gastado, por mes y por categoría',
      },
    ],
  },
  vencimientos: {
    src: `${VG}/admin/02-vencimientos.webp`,
    width: 1360,
    height: 900,
    alt: 'Vencimientos: contadores de vencidos, próximos y sin registro, y la lista ordenada por urgencia con los días que faltan',
    hiDpi: true,
    markers: [
      {
        x: 22.9,
        y: 14.9,
        w: 43.2,
        h: 9.4,
        label: 'Cuántos hay de cada grupo: toca uno para ver solo esos',
      },
      { x: 44.7, y: 23.3, w: 28.5, h: 5.3, label: 'Al entrar ves solo lo que requiere atención' },
      { x: 72.8, y: 60.1, w: 25.0, h: 64.2, label: 'Su estado y cuántos días faltan o ya pasaron' },
      { x: 94.6, y: 35.5, w: 2.8, h: 5.4, label: 'Los tres puntos: «Registrar renovación»' },
    ],
  },
  registro: {
    src: `${VG}/admin/03-registro.webp`,
    width: 1360,
    height: 900,
    alt: 'Registro de trámites con unidad, tipo, fechas, referencia, emisor, costo y número de archivos',
    hiDpi: true,
    markers: [
      { x: 23.2, y: 13.0, w: 43.8, h: 5.6, label: 'Busca por unidad, tipo, referencia o emisor' },
      { x: 80.8, y: 13.1, w: 9.5, h: 5.3, label: 'Exportar CSV: descarga la lista para Excel' },
      { x: 92.2, y: 13.1, w: 12.9, h: 5.3, label: 'Registrar trámite' },
      { x: 95.5, y: 25.2, w: 2.8, h: 4.2, label: 'Los tres puntos: Editar o Eliminar' },
    ],
  },
  unidad: {
    src: `${VG}/admin/04-tramites-de-una-unidad.webp`,
    width: 1360,
    height: 1240,
    alt: 'Pestaña Trámites Vehiculares de una unidad: resumen, licencia del conductor, estado por tipo e historial con archivos',
    hiDpi: true,
    markers: [
      {
        x: 39.4,
        y: 29.0,
        w: 76.1,
        h: 7.7,
        label: 'El resumen de la unidad y la licencia de su conductor',
      },
      { x: 92.1, y: 27.0, w: 13.2, h: 3.8, label: 'Registrar trámite' },
      { x: 50.0, y: 44.4, w: 97.4, h: 22.4, label: 'Cómo está cada papel hoy' },
      {
        x: 50.0,
        y: 73.8,
        w: 97.4,
        h: 34.1,
        label: 'Todo lo que se ha tramitado; el archivo se abre al tocarlo',
      },
    ],
  },
  licencias: {
    src: `${VG}/admin/05-licencias.webp`,
    width: 1360,
    height: 691,
    alt: 'Licencias de los conductores con su vencimiento, su estado y la unidad que manejan',
    hiDpi: true,
    markers: [
      { x: 22.9, y: 19.5, w: 43.2, h: 12.3, label: 'Cuántas hay de cada grupo' },
      { x: 10.4, y: 28.8, w: 18.1, h: 3.8, label: 'Las licencias se corrigen en Conductores' },
      { x: 67.1, y: 64.1, w: 22.9, h: 44.3, label: 'Su estado y los días que faltan' },
      { x: 92.9, y: 64.1, w: 9.7, h: 44.3, label: 'La unidad que maneja' },
    ],
  },
  unidades: {
    src: `${VG}/admin/06-unidades.webp`,
    width: 1360,
    height: 900,
    alt: 'Unidades vistas desde Trámites, con la columna Próximo vencimiento',
    hiDpi: true,
    markers: [
      {
        x: 75.4,
        y: 56.4,
        w: 24.3,
        h: 68.4,
        label: 'Próximo vencimiento: lo más urgente de cada unidad',
      },
      { x: 21.2, y: 29.0, w: 39.9, h: 6.4, label: 'Toca una unidad para ver todos sus trámites' },
    ],
  },
  tipos: {
    src: `${VG}/admin/07-tipos.webp`,
    width: 1360,
    height: 620,
    alt: 'Tipos de trámite con su categoría, a qué unidades aplica, su vigencia, su anticipación y si es requerido',
    hiDpi: true,
    markers: [
      { x: 93.5, y: 19.0, w: 10.4, h: 7.7, label: 'Nuevo tipo' },
      { x: 46.5, y: 56.5, w: 13.8, h: 61.3, label: 'A qué tipos de unidad se le pide' },
      {
        x: 67.4,
        y: 56.5,
        w: 16.0,
        h: 61.3,
        label: 'Cuánto dura y cuántos días antes pasa a «Próximo»',
      },
      {
        x: 83.8,
        y: 56.5,
        w: 7.5,
        h: 61.3,
        label: 'Requerido: si falta, la unidad queda «Sin registro»',
      },
    ],
  },
  unidadMonitor: {
    src: `${VG}/monitorista/01-tramites-de-una-unidad.webp`,
    width: 1440,
    height: 900,
    alt: 'La misma pestaña vista por un Monitorista: los datos y los archivos, sin botones para registrar o editar',
    hiDpi: true,
    markers: [
      { x: 68.2, y: 29.7, w: 13.1, h: 4.7, label: 'La pestaña de los papeles' },
      { x: 55.0, y: 39.9, w: 71.9, h: 10.7, label: 'Si está al corriente y qué vence primero' },
      { x: 94.1, y: 91.1, w: 5.7, h: 16.8, label: 'Toca el archivo para abrir el papel' },
    ],
  },
};

const STATES: DocTable = {
  title: 'Estados de un trámite',
  columns: ['Estado', 'Qué significa', 'Qué hacer'],
  rows: [
    {
      cells: ['Vencido', 'Ya pasó su fecha.', 'Renovarlo hoy.'],
      tone: 'danger',
    },
    {
      cells: [
        'Sin registro',
        'Es obligatorio para la unidad y nadie lo ha capturado.',
        'Buscar el papel y registrarlo, o tramitarlo.',
      ],
      tone: 'danger',
    },
    {
      cells: ['Próximo', 'Vence dentro de los días de anticipación.', 'Pedir la renovación.'],
      tone: 'warning',
    },
    { cells: ['Vigente', 'Todavía le queda tiempo.', 'Nada.'], tone: 'success' },
    {
      cells: ['Sin vencimiento', 'Está registrado y no tiene fecha de fin.', 'Nada.'],
      tone: 'neutral',
    },
  ],
};

const LICENSE_STATES: DocTable = {
  title: 'Estados de una licencia',
  columns: ['Estado', 'Qué significa'],
  rows: [
    { cells: ['Vencida', 'El conductor no debe manejar.'], tone: 'danger' },
    { cells: ['Sin dato', 'Falta capturar la fecha en su ficha.'], tone: 'danger' },
    { cells: ['Próxima', 'Vence en 30 días o menos.'], tone: 'warning' },
    { cells: ['Vigente', 'Le quedan más de 30 días.'], tone: 'success' },
    { cells: ['Permanente', 'No vence.'], tone: 'neutral' },
  ],
};

export const VIGILINER_TRAMITES: Product = {
  slug: 'vigiliner-tramites',
  familySlug: 'vigiliner',
  moduleName: 'Trámites Vehiculares',
  moduleSummary:
    'Los vencimientos de cada unidad y las licencias de los conductores, a la vista antes de que sea tarde.',
  moduleIcon: 'document',
  moduleStage: 'Papeles al día',
  moduleStory: {
    time: '13:05',
    title: 'Un papel está por vencer',
    text: 'El tablero de vencimientos muestra qué trámite de la EJ-101 está por vencer. Se registra la renovación y la unidad circula tranquila.',
  },
  name: 'Vigiliner · Trámites Vehiculares',
  shortDescription:
    'Pólizas, verificaciones, tenencias y licencias: qué vence, cuándo y cuánto ha costado.',
  status: 'disponible',
  iconUrl: 'products/vigiliner-icon.webp',
  logoUrl: 'products/vigiliner.webp',
  logoWidth: 333,
  logoHeight: 351,
  functionalDoc: [
    {
      title: '¿Qué es Trámites Vehiculares?',
      summary: 'Es la agenda de los papeles de la flota: qué tiene cada unidad y cuándo se acaba.',
      paragraphs: [
        'Cada unidad necesita papeles para circular: póliza de seguro, verificación, tenencia. Aquí se guarda cada trámite con su fecha, su costo y su archivo, y Vigiliner calcula cuáles están por vencer.',
        'También muestra las licencias de los conductores, porque una unidad en regla tampoco debe salir con una licencia vencida.',
      ],
      callouts: [
        {
          kind: 'warning',
          text: 'Vigiliner muestra lo que vence, pero no manda avisos ni hace la renovación. Alguien debe entrar a revisar; una vez por semana es un buen hábito.',
        },
        {
          kind: 'example',
          text: 'A la póliza de la EJ-101 le quedan 12 días y aparece como «Próximo». Se pide la renovación, llega el papel, se registra con su archivo y la unidad vuelve a «Vigente».',
        },
      ],
    },
    {
      title: 'Quién participa',
      summary: 'El administrador registra; el monitorista consulta.',
      items: [
        'Admin de empresa: ve el módulo completo, registra y renueva trámites y define qué papeles necesita cada tipo de unidad.',
        'Monitorista: consulta los trámites de una unidad desde su ficha. No tiene el módulo en su menú y no puede cambiar nada.',
        'Cliente visualización: no entra a los trámites.',
      ],
    },
    {
      title: 'Cómo decide Vigiliner el estado',
      summary: 'Mira el trámite más reciente de cada tipo y cuenta los días.',
      tables: [STATES],
      items: [
        'Cuenta el último trámite realizado. Los anteriores se quedan en el historial.',
        'La anticipación se define en cada tipo de trámite. Al crear uno nuevo propone 30 días.',
        'Un trámite que no es requerido solo aparece cuando ya tiene un registro. Nunca sale como «Sin registro».',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'El estado se calcula, no se guarda',
      paragraphs: [
        'Nadie marca un trámite como vencido. Cada vez que abres la pantalla, Vigiliner compara la fecha de vencimiento con el día de hoy, en hora de la Ciudad de México.',
      ],
    },
    {
      title: 'Las pantallas no se actualizan solas',
      paragraphs: [
        'A diferencia del mapa, estas pantallas no cambian en vivo. Si alguien más registró un trámite, usa el botón de actualizar, el de las flechas en círculo.',
      ],
    },
    {
      title: 'Los archivos son privados',
      paragraphs: [
        'Cada archivo se abre con un enlace temporal que dura una hora. Si compartes ese enlace, después deja de funcionar: manda el archivo.',
      ],
    },
    {
      title: 'Tipos de trámite iniciales',
      paragraphs: [
        'Cada empresa empieza con seis tipos: Verificación de emisiones, Póliza de seguro, Tenencia / refrendo, Tarjeta de circulación, Permiso SICT y Verificación físico-mecánica. Los tres primeros son requeridos. Los dos últimos aplican solo a camiones y tractocamiones.',
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Monitorista', 'Admin de empresa'],
    rows: [
      { capability: 'Ver los trámites y archivos de una unidad', values: ['Sí', 'Sí'] },
      { capability: 'Ver la licencia del conductor de una unidad', values: ['Sí', 'Sí'] },
      { capability: 'Dashboard y vencimientos de toda la flota', values: ['—', 'Sí'] },
      { capability: 'Registrar, renovar, editar y eliminar trámites', values: ['—', 'Sí'] },
      { capability: 'Lista de licencias', values: ['—', 'Sí'] },
      { capability: 'Tipos de trámite', values: ['—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'monitor',
      name: 'Monitorista',
      summary: 'Consultas los papeles de una unidad cuando alguien te los pide.',
      steps: [
        {
          title: 'Consultar los trámites de una unidad',
          summary: 'Útil cuando detienen a un conductor y necesita su póliza.',
          description: [
            'En el menú, entra a Unidades y toca la unidad.',
            'Abre la pestaña «Trámites Vehiculares».',
            'Arriba ves si está al corriente, qué vence primero y la licencia del conductor.',
            'En «Historial», toca el archivo para abrir el papel.',
          ],
          tables: [STATES],
          callouts: [
            {
              kind: 'tip',
              text: 'Si ves algo vencido, avisa al administrador de tu empresa. Tú no puedes registrar la renovación.',
            },
          ],
          screenshots: [SHOT.unidadMonitor],
        },
      ],
    },
    {
      id: 'company-admin',
      name: 'Admin de empresa',
      summary: 'Cuidas que ninguna unidad ni conductor circule con un papel vencido.',
      steps: [
        {
          title: 'Dashboard de trámites',
          summary: 'Cómo está la flota, en una sola pantalla.',
          description: [
            'Entra a Trámites Vehiculares, en la barra de la izquierda.',
            'Empieza por las tarjetas en ámbar, «Requiere atención». Toca una para ir a su lista.',
            '«Cumplimiento» dice qué parte de los trámites requeridos está al corriente.',
            'Más abajo ves cuánto se ha gastado, por mes y por categoría.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Mira primero «Unidades sin seguro vigente»: cuenta las que tienen la póliza vencida y las que nunca la registraron.',
            },
          ],
          screenshots: [SHOT.dashboard],
        },
        {
          title: 'Revisar vencimientos y renovar',
          summary: 'Lo más urgente está siempre arriba.',
          description: [
            'Entra a Vencimientos. Al abrir ves solo lo que requiere atención: primero lo vencido, después lo que falta y al final lo próximo.',
            'Toca un contador de arriba para ver solo ese grupo, o busca una unidad.',
            'Tramita la renovación con la aseguradora, el verificentro o la dependencia. Ese paso ocurre fuera de Vigiliner.',
            'Con el papel en la mano, abre el menú de los tres puntos de esa fila y toca «Registrar renovación». La unidad y el tipo ya vienen elegidos.',
            'Completa los datos, adjunta el papel y toca «Guardar». El renglón sale de los pendientes.',
          ],
          tables: [STATES],
          callouts: [
            {
              kind: 'warning',
              text: 'La fecha de «Vence» es una sugerencia: la de realización más la vigencia del tipo. Compárala siempre con el papel.',
            },
          ],
          practice: 'policy',
          screenshots: [SHOT.vencimientos],
        },
        {
          title: 'Registrar un trámite',
          summary: 'Para un papel que todavía no está en Vigiliner.',
          description: [
            'Entra a Registro y toca «Registrar trámite».',
            'Elige la unidad. Después aparecen los tipos de trámite que le aplican.',
            'Llena los datos, adjunta el papel y toca «Guardar».',
          ],
          fields: [
            { name: 'Unidad', what: 'De quién es el papel.', required: true },
            {
              name: 'Tipo de trámite',
              what: 'Solo salen los que aplican a esa unidad.',
              required: true,
            },
            { name: 'Realizado', what: 'El día en que se hizo. Propone hoy.', required: true },
            { name: 'Vence', what: 'La fecha que dice el papel. Vacío si no vence.' },
            { name: 'Referencia', what: 'El número de póliza, folio u holograma.' },
            { name: 'Emisor', what: 'La aseguradora, el verificentro o la dependencia.' },
            { name: 'Costo (MXN)', what: 'Lo que se pagó. Con él se calcula el gasto.' },
            { name: 'Archivos', what: 'Hasta cinco, en PDF, JPG, PNG o WEBP, de 10 MB o menos.' },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Si dejas «Vence» vacío, el trámite queda «Sin vencimiento» y nunca aparecerá entre los pendientes.',
            },
          ],
          screenshots: [SHOT.registro],
        },
        {
          title: 'Corregir o eliminar un trámite',
          summary: 'Editar es para corregir errores, no para renovar.',
          description: [
            'En Registro, busca el trámite por unidad, tipo, referencia o emisor.',
            'Abre el menú de los tres puntos y toca «Editar» o «Eliminar».',
            'La unidad no se puede cambiar. Si te equivocaste de unidad, elimina el trámite y regístralo de nuevo.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Si renuevas editando el trámite anterior, pierdes su fecha, su costo y su número. Usa «Registrar renovación».',
            },
            {
              kind: 'tip',
              text: '«Exportar CSV» descarga lo que ves en pantalla, con los filtros aplicados. Se abre en Excel.',
            },
          ],
        },
        {
          title: 'Trámites de una unidad',
          summary: 'Todos los papeles de una unidad y lo que ha costado tenerla en regla.',
          description: [
            'En Trámites Vehiculares, entra a Unidades. La columna «Próximo vencimiento» muestra lo más urgente de cada una.',
            'Toca una unidad: su ficha se abre en «Trámites Vehiculares».',
            'Arriba está el resumen, con la licencia del conductor. Después, el estado de cada tipo y el historial.',
            'Desde aquí también puedes registrar, renovar y abrir los archivos.',
          ],
          screenshots: [SHOT.unidad, SHOT.unidades],
        },
        {
          title: 'Licencias de los conductores',
          summary: 'Quién no debe manejar y a quién hay que avisarle.',
          description: [
            'Entra a Licencias. Primero salen las vencidas, después las que no tienen dato y las próximas.',
            'La columna «Unidad» dice qué unidad tiene asignada cada conductor.',
            'Para corregir una licencia, toca «Conductores» y edítala en su ficha. Aquí solo se consulta.',
          ],
          tables: [LICENSE_STATES],
          businessRules: [
            'Solo aparecen los conductores activos.',
            'La anticipación de las licencias es siempre de 30 días.',
          ],
          screenshots: [SHOT.licencias],
        },
        {
          title: 'Tipos de trámite',
          summary: 'La lista de papeles que necesita cada tipo de unidad.',
          description: [
            'Entra a Tipos de trámite y toca «Nuevo tipo», o abre el menú de los tres puntos para editar uno.',
            'Marca a qué tipos de unidad aplica. Sin marcar ninguno, aplica a todos.',
            'Guarda. Los vencimientos se recalculan con la nueva regla.',
          ],
          fields: [
            { name: 'Nombre', what: 'No se puede repetir en tu empresa.', required: true },
            {
              name: 'Categoría',
              what: 'Verificación, Seguro, Tenencia, Placas, Permiso federal u Otro.',
              required: true,
            },
            { name: 'Aplica a', what: 'Los tipos de unidad que lo necesitan.' },
            { name: 'Vigencia (meses)', what: 'Con ella se sugiere la fecha de «Vence».' },
            {
              name: 'Anticipación (días)',
              what: 'Cuántos días antes pasa a «Próximo».',
              required: true,
            },
            { name: 'Requerido', what: 'Si falta, la unidad queda «Sin registro».' },
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Si un trámite tarda mucho en salir, súbele la anticipación. Con 60 días tendrás dos meses para hacerlo.',
            },
          ],
          screenshots: [SHOT.tipos],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'renovar-poliza',
      featuredLabel: 'Renovar una póliza',
      title: 'Renovar la póliza de seguro de una unidad',
      role: 'Admin de empresa',
      summary: 'Sin perder la anterior y sin un día de hueco.',
      steps: [
        {
          title: 'Encuéntrala en Vencimientos',
          description: 'Filtra por la categoría Seguro.',
          screenshot: SHOT.vencimientos,
        },
        {
          title: 'Pide la renovación',
          description: 'Con la aseguradora, antes de la fecha de vencimiento.',
        },
        {
          title: 'Toca «Registrar renovación»',
          description: 'Está en el menú de los tres puntos de esa fila.',
        },
        {
          title: 'Copia los datos del papel',
          description: 'Revisa sobre todo «Vence» y adjunta el PDF antes de guardar.',
        },
        {
          title: 'Comprueba el resultado',
          description: 'En la ficha de la unidad, la póliza debe decir «Vigente».',
          screenshot: SHOT.unidad,
        },
      ],
    },
    {
      id: 'mostrar-poliza',
      featuredLabel: 'Abrir la póliza de una unidad',
      title: 'Abrir la póliza de una unidad en un momento',
      role: 'Monitorista y Admin de empresa',
      summary: 'Cuando la piden en la calle.',
      steps: [
        { title: 'Busca la unidad', description: 'En Unidades, por su número o su placa.' },
        {
          title: 'Abre «Trámites Vehiculares»',
          description: 'Es una pestaña de la ficha de la unidad.',
          screenshot: SHOT.unidadMonitor,
        },
        {
          title: 'Toca el archivo de la póliza',
          description: 'Está en «Historial». Descárgalo y mándaselo al conductor.',
        },
      ],
    },
    {
      id: 'nuevo-tipo-tramite',
      title: 'Agregar un papel que la flota debe tener',
      role: 'Admin de empresa',
      summary: 'Una regla y Vigiliner señala a quién le falta.',
      steps: [
        {
          title: 'Crea el tipo',
          description: 'En Tipos de trámite, toca «Nuevo tipo».',
          screenshot: SHOT.tipos,
        },
        {
          title: 'Di a qué unidades aplica y márcalo «Requerido»',
          description: 'Sin esa marca, Vigiliner no señala a las que no lo tienen.',
        },
        {
          title: 'Revisa Vencimientos',
          description: 'Las unidades sin ese papel aparecen como «Sin registro».',
          screenshot: SHOT.vencimientos,
        },
      ],
    },
  ],
};
