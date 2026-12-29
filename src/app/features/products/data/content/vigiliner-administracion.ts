import { DocTable, Product } from '../../../../shared/models/product.model';

/**
 * Administración de la plataforma Vigiliner, tal como funciona hoy en producción.
 * Fuentes: el código de producción (repo `new-vigiliner`, rama `main`, revisado el 2026-12-28), sus
 * especificaciones y las pantallas reales, capturadas en solo lectura con un inventario ficticio
 * (scripts/capture/vigiliner/demo-administracion.mjs).
 */

const VG = 'products/vigiliner/administracion/super';

const SHOT = {
  empresas: {
    src: `${VG}/01-empresas.webp`,
    width: 1360,
    height: 700,
    alt: 'Empresas Cliente: totales, filtros y la lista con plan, unidades, usuarios, administradores, fecha de creación y estado',
    hiDpi: true,
    markers: [
      { x: 91.6, y: 32.4, w: 12.3, h: 6.1, label: 'Dar de alta una empresa' },
      { x: 49.3, y: 32.4, w: 37.4, h: 6.3, label: 'Filtra por plan, estado o tipo de cuenta' },
      {
        x: 61.3,
        y: 66.4,
        w: 5.4,
        h: 42.0,
        label: 'Una empresa sin administradores no puede invitar a su equipo',
      },
      { x: 94.8, y: 48.2, w: 2.8, h: 5.6, label: 'Los tres puntos: editar, suspender o eliminar' },
    ],
  },
  usuarios: {
    src: `${VG}/02-usuarios.webp`,
    width: 1360,
    height: 900,
    alt: 'Usuarios de toda la plataforma con correo, rol, perfil de acceso, empresa, estado e invitación',
    hiDpi: true,
    markers: [
      { x: 92.6, y: 13.1, w: 11.6, h: 4.6, label: 'Invitar a una persona' },
      { x: 42.4, y: 50.1, w: 12.5, h: 54.9, label: 'Lo que puede hacer' },
      {
        x: 55.7,
        y: 50.1,
        w: 12.5,
        h: 54.9,
        label: 'Lo que puede ver: su perfil y, abajo, sus unidades',
      },
      { x: 93.5, y: 50.1, w: 8.2, h: 54.9, label: 'Si ya aceptó la invitación' },
    ],
  },
  perfiles: {
    src: `${VG}/03-perfiles-de-acceso.webp`,
    width: 1360,
    height: 620,
    alt: 'Perfiles de acceso con los tipos de unidad que incluyen, sus usuarios y sus empresas',
    hiDpi: true,
    markers: [
      { x: 93.1, y: 19.0, w: 10.7, h: 6.6, label: 'Crear un perfil' },
      { x: 7.6, y: 36.8, w: 12.6, h: 4.8, label: 'Los tipos de unidad que se pueden ver' },
      { x: 71.2, y: 43.7, w: 9.6, h: 4.2, label: 'Cuántas personas lo tienen' },
    ],
  },
  gps: {
    src: `${VG}/04-dispositivos-gps.webp`,
    width: 1360,
    height: 900,
    alt: 'Inventario de dispositivos GPS con número físico, modelo, IMEI, batería, línea y unidad',
    hiDpi: true,
    markers: [
      { x: 91.8, y: 13.1, w: 13.4, h: 4.6, label: 'Registrar un equipo nuevo' },
      { x: 45.1, y: 19.9, w: 6.6, h: 3.0, label: 'Disponible: no está en ninguna unidad' },
      { x: 12.6, y: 42.0, w: 22.6, h: 6.0, label: 'La unidad que lo lleva' },
      {
        x: 30.0,
        y: 48.4,
        w: 8.2,
        h: 4.1,
        label: '«Prueba» solo aparece si el GPS no está en una unidad',
      },
    ],
  },
  telefonos: {
    src: `${VG}/05-telefonos.webp`,
    width: 1360,
    height: 900,
    alt: 'Líneas telefónicas con número físico, compañía, ICCID, plan y el GPS que las usa',
    hiDpi: true,
    markers: [
      { x: 92.4, y: 13.1, w: 12.1, h: 4.6, label: 'Registrar una línea' },
      { x: 49.2, y: 13.1, w: 40.1, h: 4.6, label: 'Filtra por compañía, plan o estado' },
      { x: 12.7, y: 42.4, w: 22.5, h: 6.2, label: 'El GPS que usa esta línea' },
    ],
  },
  bitacora: {
    src: `${VG}/06-bitacora-gps.webp`,
    width: 1360,
    height: 900,
    alt: 'Bitácora GPS, pestaña Movimientos: qué equipo se entregó, a qué unidad, quién lo recibió y quién lo registró',
    hiDpi: true,
    markers: [
      { x: 11.5, y: 12.9, w: 20.9, h: 4.3, label: 'Entregas hechas y entregas anotadas a mano' },
      { x: 57.4, y: 59.4, w: 14.9, h: 60.7, label: 'Quién recibió el equipo' },
      { x: 89.4, y: 59.4, w: 12.3, h: 60.7, label: 'Vigente, o la fecha en que se retiró' },
    ],
  },
  programados: {
    src: `${VG}/07-entregas-programadas.webp`,
    width: 1360,
    height: 620,
    alt: 'Bitácora GPS, pestaña Programados: entregas registradas a mano',
    hiDpi: true,
    markers: [
      { x: 91.9, y: 28.6, w: 13.1, h: 6.6, label: 'Anotar una entrega' },
      { x: 63.4, y: 63.7, w: 14.3, h: 42.9, label: 'Quién recibió el equipo' },
      { x: 96.4, y: 45.4, w: 2.6, h: 5.6, label: 'Eliminar una entrega anotada por error' },
    ],
  },
  comandos: {
    src: `${VG}/08-historial-de-comandos.webp`,
    width: 1360,
    height: 900,
    alt: 'Historial de comandos de la EJ-101 con estado, fechas, operador y ubicación',
    hiDpi: true,
    markers: [
      { x: 10.9, y: 13.0, w: 19.7, h: 4.4, label: 'La unidad' },
      { x: 35.5, y: 13.0, w: 29.0, h: 4.4, label: 'El periodo' },
      { x: 24.7, y: 51.6, w: 9.4, h: 38.2, label: 'Si el GPS lo confirmó' },
      { x: 68.3, y: 51.6, w: 13.7, h: 38.2, label: 'Quién lo envió' },
    ],
  },
  sinSenal: {
    src: `${VG}/09-sin-senal-ahora.webp`,
    width: 1360,
    height: 780,
    alt: 'Desconexiones, pestaña Sin señal ahora: unidades sin señal hace más de una hora, con operador, última ubicación, señales y severidad',
    hiDpi: true,
    markers: [
      { x: 50.4, y: 66.4, w: 5.3, h: 42.6, label: 'Cuánto lleva en silencio' },
      { x: 70.1, y: 66.4, w: 8.1, h: 42.6, label: 'Dónde se vio por última vez' },
      { x: 80.4, y: 66.4, w: 10.0, h: 42.6, label: 'Lo que pasaba justo antes' },
      { x: 93.5, y: 66.4, w: 5.3, h: 42.6, label: 'Empieza por las críticas' },
    ],
  },
  saltos: {
    src: `${VG}/10-historial-de-desconexiones.webp`,
    width: 1620,
    height: 900,
    alt: 'Desconexiones, pestaña Historial: silencios de más de una hora con inicio, regreso, duración, señales, severidad y estatus actual',
    hiDpi: true,
    markers: [
      { x: 52.2, y: 61.9, w: 5.8, h: 54.0, label: 'Cuánto duró cada silencio' },
      { x: 78.9, y: 62.4, w: 8.1, h: 52.9, label: 'Lo que pasaba justo antes' },
      { x: 93.6, y: 61.9, w: 7.9, h: 54.0, label: 'Si hoy ya reporta' },
    ],
  },
  unidades: {
    src: `${VG}/12-unidades.webp`,
    width: 1360,
    height: 900,
    alt: 'Unidades de todas las empresas con kilometraje, vehículo, empresa, conductor, estatus y señal GPS, y el botón Nueva unidad',
    hiDpi: true,
    markers: [
      { x: 92.8, y: 13, w: 11.4, h: 4.6, label: 'Nueva unidad' },
      { x: 49.2, y: 18, w: 13.8, h: 4.4, label: 'Filtra por empresa' },
      { x: 40, y: 58.5, w: 9, h: 64.2, label: 'La empresa de cada unidad' },
      { x: 85.6, y: 58.5, w: 6, h: 64.2, label: 'Si su GPS ya reporta' },
    ],
  },
  tipos: {
    src: `${VG}/11-tipos-de-unidad.webp`,
    width: 1360,
    height: 900,
    alt: 'Tipos de unidad agrupados por categoría, con su valor, su prefijo y cuántas unidades lo usan',
    hiDpi: true,
    markers: [
      { x: 92.0, y: 13.1, w: 11.4, h: 4.6, label: 'Agregar un tipo' },
      {
        x: 48.5,
        y: 60.6,
        w: 4.6,
        h: 66.9,
        label: 'Las tres letras con que empieza el nombre de la unidad',
      },
      { x: 61.1, y: 60.6, w: 2.8, h: 66.9, label: 'Un tipo con unidades no se puede eliminar' },
      { x: 94.8, y: 29.0, w: 2.8, h: 4.0, label: 'Los tres puntos: editar, ordenar, desactivar' },
    ],
  },
};

const ROLES: DocTable = {
  title: 'Qué rol darle a cada persona',
  columns: ['Rol', 'Qué puede hacer', 'Empresas'],
  rows: [
    {
      cells: ['Super Admin', 'Todo, en todas las empresas. Es tu rol.', 'La plataforma completa'],
      tone: 'danger',
    },
    {
      cells: [
        'Admin de empresa',
        'Administra las unidades y las personas de su empresa.',
        'Una o varias',
      ],
      tone: 'warning',
    },
    {
      cells: ['Monitorista', 'Vigila las unidades y envía acciones remotas.', 'Una o varias'],
      tone: 'info',
    },
    {
      cells: ['Cliente visualización', 'Solo mira.', 'Una, o todas con «Ver todas las empresas»'],
      tone: 'neutral',
    },
  ],
};

const REMOVE_ACCESS: DocTable = {
  title: 'Quitar el acceso',
  columns: ['Opción', 'Qué pasa', 'Cuándo usarla'],
  rows: [
    {
      cells: [
        'Desactivar acceso',
        'No puede entrar. Su rol, su perfil y sus unidades se conservan.',
        'Vacaciones, una licencia o una duda.',
      ],
      tone: 'warning',
    },
    {
      cells: [
        'Revocar acceso',
        'Se eliminan su perfil y su rol. No se puede deshacer.',
        'La persona ya no trabaja en la empresa.',
      ],
      tone: 'danger',
    },
  ],
};

const SCOPES: DocTable = {
  title: '«Unidades específicas»: qué verá',
  columns: ['Opción', 'Qué ve hoy', 'Qué pasa con una unidad nueva'],
  rows: [
    { cells: ['Todas sus unidades', 'Todas las de sus empresas.', 'La ve.'], tone: 'success' },
    {
      cells: ['Solo estas', 'Solo las que marques.', 'No la ve hasta que la agregues.'],
      tone: 'warning',
    },
    { cells: ['Todas excepto estas', 'Todas, menos las que marques.', 'La ve.'], tone: 'info' },
  ],
};

const SEVERITY: DocTable = {
  title: 'La severidad de una desconexión',
  columns: ['Severidad', 'Tiempo sin señal'],
  rows: [
    { cells: ['Media', 'De 1 a 6 horas.'], tone: 'warning' },
    { cells: ['Alta', 'De 6 a 12 horas.'], tone: 'warning' },
    { cells: ['Crítica', '12 horas o más.'], tone: 'danger' },
  ],
};

const SIGNALS: DocTable = {
  title: 'Las señales: qué reportó el GPS justo antes',
  columns: ['Señal', 'Qué significa', 'Qué revisar'],
  rows: [
    {
      cells: [
        'En movimiento',
        'La unidad avanzaba a más de 3 km/h.',
        'Si pasó por una zona sin cobertura, o si alguien lo desconectó en ruta.',
      ],
    },
    {
      cells: [
        'Sin alimentación',
        'El GPS dejó de recibir corriente de la unidad.',
        'La batería de la unidad y el cable del equipo.',
      ],
    },
    {
      cells: [
        'Bloqueada',
        'La unidad estaba desactivada.',
        'Quién la desactivó, en Historial de comandos.',
      ],
    },
  ],
};

const COMMAND_STATUS: DocTable = {
  title: 'El estado de un comando',
  columns: ['Estado', 'Qué significa'],
  rows: [
    { cells: ['Enviando / En ruta', 'Va camino al GPS.'], tone: 'info' },
    { cells: ['Confirmado', 'El GPS respondió a la orden.'], tone: 'success' },
    {
      cells: [
        'Sin confirmar',
        'El GPS no respondió en 3 minutos. Puede que la haya cumplido: comprueba el estado de la unidad.',
      ],
      tone: 'warning',
    },
    { cells: ['Falló', 'No se pudo enviar.'], tone: 'danger' },
  ],
};

const REAL_ACCOUNT =
  'No es una vista previa. Lo que hagas dentro de esa cuenta es real y queda a nombre de esa persona, también las acciones remotas. Entra solo a mirar y sal con «Volver a mi cuenta».';

export const VIGILINER_ADMINISTRACION: Product = {
  slug: 'vigiliner-administracion',
  familySlug: 'vigiliner',
  moduleName: 'Administración',
  moduleSummary:
    'Empresas, usuarios, perfiles de acceso, dispositivos GPS, líneas y catálogos de toda la plataforma.',
  moduleIcon: 'shield',
  moduleStage: 'Todo bajo control',
  moduleStory: {
    time: '18:30',
    title: 'Vuelve a casa',
    text: 'Detrás de cada kilómetro hay orden: quién puede ver la unidad, qué GPS lleva y qué comandos se le enviaron. Mañana, a ruta otra vez.',
  },
  name: 'Vigiliner · Administración',
  shortDescription: 'Empresas, usuarios, permisos, equipos GPS y catálogos.',
  status: 'disponible',
  iconUrl: 'products/vigiliner-icon.webp',
  logoUrl: 'products/vigiliner.webp',
  logoWidth: 333,
  logoHeight: 351,
  functionalDoc: [
    {
      title: '¿Qué es Administración?',
      summary: 'Lo que hace falta para que los demás módulos funcionen.',
      paragraphs: [
        'Aquí se dan de alta las empresas, las personas y los equipos GPS. También se decide qué ve cada quien y se revisa qué se le envió a cada unidad.',
        'No es una sola pantalla. Una parte está en «Gestión», al final de la barra de la izquierda. La otra está dentro de Monitoreo: los equipos GPS, los reportes y los catálogos.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'La EJ-101 se ve en el mapa porque pertenece a una empresa, lleva un GPS, ese GPS tiene una línea y alguien tiene permiso de verla. Si falta uno de los cuatro, no aparece.',
        },
      ],
    },
    {
      title: 'Quién participa',
      summary: 'Solo el Super Administrador.',
      items: [
        'Super Administrador: administra todas las empresas de la plataforma. En pantalla aparece como «Super Admin».',
        'Admin de empresa: tiene sus propias pantallas de Usuarios y Perfiles de acceso, limitadas a su empresa. Están en el manual de Monitoreo.',
      ],
    },
    {
      title: 'Cómo se decide qué ve una persona',
      summary: 'Cuatro filtros, del más amplio al más fino.',
      items: [
        'Rol: qué puede hacer.',
        'Empresas: de cuáles ve información.',
        'Perfil de acceso: qué tipos de unidad ve, por ejemplo solo la flota vehicular.',
        'Unidades específicas: qué unidades ve, una por una.',
      ],
      tables: [ROLES],
      callouts: [
        {
          kind: 'tip',
          text: 'El perfil y las unidades específicas solo limitan a Monitoristas y Clientes visualización. Un Admin de empresa ve todo lo de sus empresas.',
        },
      ],
    },
    {
      title: 'El camino de un equipo GPS',
      summary: 'Del inventario a la unidad, con registro de cada entrega.',
      items: [
        'La línea se registra en Teléfonos y el equipo en Dispositivos GPS, donde se le asigna su línea.',
        'Mientras no está en una unidad, el equipo aparece como «Disponible» y se puede probar.',
        'Al asignarlo a una unidad, pasa a «Asignado» y la entrega queda en la Bitácora GPS: fecha, unidad y quién lo recibió.',
        'Si se cambia de unidad, la entrega anterior se cierra sola.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Un GPS, una unidad',
      paragraphs: [
        'Una unidad tiene un solo GPS vigente, y un GPS está en una sola unidad. Al asignarlo a otra, Vigiliner cierra la asignación anterior en el mismo paso.',
      ],
    },
    {
      title: 'Nada se borra de verdad',
      paragraphs: [
        'Una empresa, un GPS o un teléfono eliminado deja de verse en los listados, pero su historial se conserva. La excepción es una opción de catálogo sin usar: esa sí se elimina para siempre.',
      ],
    },
    {
      title: 'Suspender una empresa no cierra sus accesos',
      paragraphs: [
        '«Suspendida» es una etiqueta para reconocerla y filtrarla. Sus usuarios siguen entrando y sus unidades siguen reportando. Para cortar el acceso, desactiva a sus usuarios.',
      ],
    },
    {
      title: 'Las desconexiones se miden por silencio',
      paragraphs: [
        'Cuenta cualquier pausa de más de una hora entre dos reportes del GPS. El historial cubre hasta 31 días por consulta y muestra las 1,000 más largas.',
      ],
    },
    {
      title: 'Las pruebas no se mezclan con las unidades',
      paragraphs: [
        'Los comandos de «Prueba» y los SMS van al equipo, no a una unidad. Por eso no aparecen en Historial de comandos.',
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Super Administrador'],
    rows: [
      { capability: 'Dar de alta empresas y unidades', values: ['Sí'] },
      { capability: 'Invitar personas a cualquier empresa', values: ['Sí'] },
      { capability: 'Entrar con la cuenta de otra persona', values: ['Sí'] },
      { capability: 'Registrar y asignar equipos GPS y líneas', values: ['Sí'] },
      { capability: 'Ver desconexiones de toda la plataforma', values: ['Sí'] },
      { capability: 'Cambiar los catálogos', values: ['Sí'] },
    ],
  },
  userManual: [
    {
      id: 'super-admin',
      name: 'Super Administrador',
      summary: 'Cuidas quién entra, qué ve cada quien y que cada unidad tenga un GPS que reporta.',
      steps: [
        {
          title: 'Empresas',
          summary: 'Las empresas que usan la plataforma.',
          description: [
            'En «Gestión», entra a Empresas y toca «Nueva empresa».',
            'Escribe su nombre, elige el tipo de cuenta y toca «Crear empresa».',
            'Toca la empresa en la lista para ver sus usuarios y sus unidades. Desde ahí puedes invitar a alguien o agregar una unidad.',
            'El plan, el estado y la integración con el ERP se cambian después, en los tres puntos, con «Editar».',
          ],
          fields: [
            { name: 'Logo', what: 'La imagen de la empresa.' },
            { name: 'Nombre', what: 'Como se verá en toda la plataforma.', required: true },
            { name: 'Tipo de cuenta', what: 'Empresa o Persona individual.' },
            {
              name: 'Integración con el ERP',
              what: 'Actívala si sus conductores internos se administran desde el ERP. Aquí ya no se podrán crear ni editar.',
            },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Suspender una empresa solo cambia su etiqueta: sus usuarios todavía pueden entrar. Si debes cortar el acceso, desactiva a cada usuario.',
            },
            {
              kind: 'tip',
              text: 'Si al abrirla dice «Esta empresa no tiene administradores asignados.», invita a un Admin de empresa. Sin esa persona, todo lo tendrás que hacer tú.',
            },
          ],
          screenshots: [SHOT.empresas],
        },
        {
          title: 'Dar de alta una unidad',
          summary: 'La unidad, su GPS y su línea, en tres pasos.',
          description: [
            'En Monitoreo, entra a Unidades y toca «Nueva unidad».',
            'En «Datos básicos», elige la empresa propietaria y el tipo, y escribe el número. Toca «Crear y continuar».',
            'En «GPS», elige uno del inventario o registra uno nuevo. Indica quién lo recibe y la fecha, y toca «Vincular GPS y continuar».',
            'En «Teléfono», elige la línea del GPS o registra una nueva.',
          ],
          fields: [
            { name: 'Empresa Propietaria', what: 'La dueña de la unidad.', required: true },
            {
              name: 'Empresa operadora',
              what: 'Solo si otra empresa usa la unidad en préstamo o renta.',
            },
            {
              name: 'Nombre de la unidad',
              what: 'Hasta tres números. Las letras del principio las pone el subtipo.',
              required: true,
            },
            { name: 'Tipo de unidad', what: 'La categoría, por ejemplo Flota vehicular.' },
            {
              name: 'Subtipo',
              what: 'Lo que es: automóvil, camión… Los perfiles de acceso filtran por este dato.',
            },
          ],
          callouts: [
            {
              kind: 'tip',
              text: '¿Todavía no tienes el equipo? Toca «Omitir por ahora» y asígnalo después desde Dispositivos GPS.',
            },
          ],
          screenshots: [SHOT.unidades],
        },
        {
          title: 'Usuarios',
          summary: 'Invitar personas y decidir qué ven.',
          description: [
            'En «Gestión», entra a Usuarios y toca «Invitar usuario».',
            'Escribe su nombre y su correo, elige el rol y las empresas, y toca «Enviar invitación». La persona recibe un correo para crear su contraseña.',
            'Para limitar lo que ve, abre los tres puntos, toca «Editar» y elige su perfil de acceso y sus unidades específicas.',
            'Si «Invitación» dice «Pendiente» y no le llegó el correo, usa «Reenviar invitación».',
          ],
          tables: [ROLES, SCOPES, REMOVE_ACCESS],
          callouts: [
            {
              kind: 'example',
              text: 'Una persona debe ver toda la flota menos el auto de Dirección. Usa «Todas excepto estas» y marca ese auto: así también verá las unidades que lleguen después.',
            },
          ],
          businessRules: ['No puedes desactivarte ni revocarte a ti mismo.'],
          practice: 'access',
          screenshots: [SHOT.usuarios],
        },
        {
          title: 'Entrar como otro usuario',
          summary: 'Para ver exactamente lo que ve una persona que pide ayuda.',
          description: [
            'En Usuarios, abre los tres puntos de la persona y toca «Entrar como este usuario».',
            'Lee el aviso y toca «Entrar». Solo cambia esa pestaña del navegador.',
            'Una barra amarilla dice de quién es la cuenta. Revisa lo que necesitas.',
            'Toca «Volver a mi cuenta».',
          ],
          callouts: [{ kind: 'warning', text: REAL_ACCOUNT }],
          businessRules: [
            'No se puede entrar a una cuenta desactivada o que no ha aceptado su invitación.',
            'Vigiliner guarda que entraste tú.',
            'Dentro de otra cuenta no se puede cambiar la contraseña.',
          ],
        },
        {
          title: 'Perfiles de acceso',
          summary: 'Un filtro por tipo de unidad que sirve para muchas personas.',
          description: [
            'En «Gestión», entra a Perfiles de acceso y toca «Nuevo perfil».',
            'Ponle un nombre, elige las empresas donde aplica y marca los tipos de unidad.',
            'Después, en Usuarios, edita a cada persona y asígnaselo.',
          ],
          businessRules: [
            'Cada persona tiene un solo perfil. Sin perfil, ve todos los tipos de unidad.',
            'Un perfil con usuarios no se puede eliminar. Primero cámbiales el perfil.',
          ],
          screenshots: [SHOT.perfiles],
        },
        {
          title: 'Dispositivos GPS',
          summary: 'El inventario de equipos y en qué unidad está cada uno.',
          description: [
            'En Monitoreo, entra a Dispositivos GPS y toca «Nuevo dispositivo» para registrar un equipo.',
            'Para instalarlo, abre los tres puntos y toca «Asignar». Elige la empresa, la unidad, quién lo recibe y la fecha.',
            'Para quitarlo, usa «Desvincular unidad». El equipo vuelve a quedar «Disponible».',
            'El buscador entiende atajos: «#282» busca por número físico, «imei:», «tel:», «unidad:» y «placa:» buscan en ese dato.',
          ],
          fields: [
            { name: 'Número físico', what: 'El de la etiqueta que lleva el equipo. No se repite.' },
            { name: 'Modelo', what: 'Sale del catálogo Modelos GPS.', required: true },
            { name: 'IMEI', what: 'El número de serie del equipo.', required: true },
            { name: 'Teléfono (SIM)', what: 'La línea que lleva puesta.' },
            {
              name: 'Entregado a',
              what: 'Al asignar: el Monitorista o Super Admin que recibe el equipo.',
              required: true,
            },
            {
              name: 'Fecha de entrega',
              what: 'Al asignar: el día en que se entregó. No puede ser futura.',
              required: true,
            },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Si eliges una unidad que dice «ya tiene GPS», el equipo anterior se desvincula. Confirma el número de la unidad antes de guardar.',
            },
          ],
          screenshots: [SHOT.gps],
        },
        {
          title: 'Probar un GPS antes de instalarlo',
          summary: 'Mejor descubrir la falla en la mesa que en el camión.',
          description: [
            'En Dispositivos GPS, busca un equipo «Disponible» que ya tenga línea.',
            'Toca «Prueba» y envía «Solicitar posición». Revisa que el equipo reporte.',
            'Si lo necesitas, prueba también la alarma, el motor o el reinicio.',
          ],
          businessRules: [
            '«Prueba» no aparece si el GPS está en una unidad. Ahí se usan las acciones remotas de Monitoreo.',
            'Si el equipo no tiene línea, el botón está apagado.',
          ],
        },
        {
          title: 'Teléfonos / SIM',
          summary: 'Las líneas que usan los GPS para comunicarse.',
          description: [
            'En Monitoreo, entra a Teléfonos y toca «Nuevo teléfono».',
            'Copia el número de la línea y el ICCID, que está impreso en la SIM.',
            'La tarjeta de cada línea dice qué GPS la usa. Si dice «Sin GPS asignado», está libre.',
          ],
          fields: [
            { name: 'Número físico', what: 'El de la etiqueta, para encontrarla.' },
            { name: 'Número de teléfono', what: 'Con su lada.', required: true },
            { name: 'Número de SIM (ICCID)', what: 'El número largo de la SIM.', required: true },
            { name: 'Compañía', what: 'Telcel o AT&T.', required: true },
            { name: 'Plan', what: 'El que se contrató para esa línea.', required: true },
            { name: 'Estado', what: 'Activo o Inactivo.', required: true },
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Antes de desactivar una línea, mira si su GPS está en una unidad. Sin línea, esa unidad puede dejar de reportar.',
            },
          ],
          screenshots: [SHOT.telefonos],
        },
        {
          title: 'SMS a GPS',
          summary: 'Configurar un equipo por mensaje, cuando ya no responde de otra forma.',
          description: [
            'En «Gestión», entra a SMS a GPS y elige el equipo por su IMEI o su número físico.',
            'Compara la tarjeta con el equipo: modelo, teléfono y unidad.',
            'Pega el mensaje del fabricante completo, con la contraseña y el «$» del final. Máximo 160 caracteres, sin acentos ni saltos de línea.',
            'Toca «Enviar» y confirma. En «SMS enviados» queda su estado.',
            'Para repetir un mensaje, toca «Reenviar» en esa lista y confirma. No hace falta escribirlo otra vez.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Un mensaje equivocado puede dejar al GPS sin comunicación. Si está instalado en una unidad, Vigiliner te pide escribir CONFIRMAR.',
            },
          ],
          businessRules: ['El GPS necesita una línea. Sin ella, no se puede enviar.'],
        },
        {
          title: 'Bitácora GPS',
          summary: 'Quién recibió cada equipo, cuándo y para qué unidad.',
          description: [
            'En Monitoreo, entra a Bitácora GPS.',
            '«Movimientos» se llena sola con cada asignación. «Vigente» es donde está hoy el equipo.',
            '«Programados» guarda las entregas que anotas con «Registrar entrega».',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Anotar una entrega en «Programados» no mueve el equipo en el inventario. Para instalarlo, asígnalo desde Dispositivos GPS.',
            },
          ],
          screenshots: [SHOT.bitacora, SHOT.programados],
        },
        {
          title: 'Historial de comandos',
          summary: 'Quién desactivó una unidad, cuándo y dónde estaba.',
          description: [
            'En Monitoreo, entra a Reportes y abre Historial de comandos.',
            'Elige la unidad y el periodo, y toca «Generar reporte».',
            'Pasa el cursor sobre la ubicación para ver el punto en un mapa pequeño.',
            'Para compartirlo, usa «Exportar CSV» o «Exportar PDF».',
          ],
          tables: [COMMAND_STATUS],
          callouts: [
            {
              kind: 'warning',
              text: 'Si alguien actuó con «Entrar como este usuario», aquí aparece el nombre del dueño de la cuenta. Pregunta antes de sacar conclusiones.',
            },
          ],
          screenshots: [SHOT.comandos],
        },
        {
          title: 'Desconexiones',
          summary: 'Las unidades que dejaron de reportar por más de una hora.',
          description: [
            'En Monitoreo, entra a Reportes y abre Desconexiones.',
            '«Sin señal ahora» muestra las que siguen en silencio, primero la que lleva más tiempo.',
            'Lee «Señales» y toca «Ver en mapa» para saber dónde se vio por última vez.',
            '«Historial» muestra los silencios que ya terminaron. Sirve para ver si una unidad lo repite.',
          ],
          tables: [SEVERITY, SIGNALS],
          callouts: [
            {
              kind: 'example',
              text: 'Seis horas sin señal en una unidad estacionada puede ser un sótano. En una que iba en movimiento y perdió la corriente, llama de inmediato.',
            },
          ],
          screenshots: [SHOT.sinSenal, SHOT.saltos],
        },
        {
          title: 'Catálogos',
          summary: 'Las opciones que aparecen en los formularios de toda la plataforma.',
          description: [
            'En Monitoreo, baja a la parte de configuración: Tipos de unidad, Condiciones de unidad, Modelos GPS y Marcas y modelos.',
            'Toca «Nueva opción», llena los datos y guarda.',
            'Con los tres puntos cambias el nombre, el orden, o la desactivas.',
          ],
          fields: [
            {
              name: 'Categoría padre',
              what: 'En Tipos de unidad: el grupo, por ejemplo Flota vehicular.',
              required: true,
            },
            { name: 'Etiqueta', what: 'El nombre que verán todos.', required: true },
            {
              name: 'Prefijo',
              what: 'En Tipos de unidad: tres letras. Con ECO, una unidad se llama ECO-136.',
              required: true,
            },
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Si una opción ya no se usa, desactívala. Deja de aparecer al crear algo nuevo y lo que ya la tenía no cambia.',
            },
          ],
          businessRules: ['Solo se puede eliminar una opción que nadie usa, y es para siempre.'],
          screenshots: [SHOT.tipos],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'empresa-nueva',
      featuredLabel: 'Dar de alta una empresa',
      title: 'Poner en marcha una empresa nueva',
      role: 'Super Administrador',
      summary: 'De la empresa vacía a su primera unidad en el mapa.',
      steps: [
        {
          title: 'Crea la empresa',
          description: 'En Empresas, toca «Nueva empresa».',
          screenshot: SHOT.empresas,
        },
        {
          title: 'Invita a su administrador',
          description: 'En Usuarios, invítalo con el rol Admin de empresa.',
          screenshot: SHOT.usuarios,
        },
        {
          title: 'Agrega la primera unidad',
          description:
            'En Unidades, toca «Nueva unidad» y sigue los tres pasos: datos, GPS y teléfono.',
        },
        {
          title: 'Comprueba que reporta',
          description: 'Búscala en el Mapa General. Si no aparece, revisa que su GPS tenga línea.',
          screenshot: SHOT.gps,
        },
      ],
    },
    {
      id: 'instalar-gps',
      featuredLabel: 'Instalar un GPS',
      title: 'Instalar o cambiar el GPS de una unidad',
      role: 'Super Administrador',
      summary: 'Del inventario a la unidad, sin perder el rastro del equipo.',
      steps: [
        {
          title: 'Registra la línea',
          description: 'En Teléfonos, toca «Nuevo teléfono» si la SIM es nueva.',
          screenshot: SHOT.telefonos,
        },
        {
          title: 'Registra el equipo y pruébalo',
          description: 'En Dispositivos GPS, asígnale su línea y toca «Prueba».',
          screenshot: SHOT.gps,
        },
        {
          title: 'Asígnalo a la unidad',
          description: 'En los tres puntos, toca «Asignar». Escribe quién lo recibió y la fecha.',
        },
        {
          title: 'Revisa la entrega',
          description: 'En Bitácora GPS debe aparecer como «Vigente».',
          screenshot: SHOT.bitacora,
        },
      ],
    },
    {
      id: 'investigar-desconexion',
      featuredLabel: 'Investigar una desconexión',
      title: 'Investigar una unidad que dejó de reportar',
      role: 'Super Administrador',
      summary: 'Qué mirar, y en qué orden, antes de llamar al conductor.',
      steps: [
        {
          title: 'Encuéntrala en Desconexiones',
          description: 'Mira cuánto lleva sin señal, sus señales y su última ubicación.',
          screenshot: SHOT.sinSenal,
        },
        {
          title: 'Revisa si se repite',
          description: 'En «Historial», busca la misma unidad.',
          screenshot: SHOT.saltos,
        },
        {
          title: 'Descarta un comando',
          description: 'Si dice «Bloqueada», busca quién la desactivó en Historial de comandos.',
          screenshot: SHOT.comandos,
        },
        {
          title: 'Revisa su línea',
          description: 'En Teléfonos, confirma que la línea de su GPS esté «Activo».',
          screenshot: SHOT.telefonos,
        },
        {
          title: 'Llama al conductor',
          description:
            'Ya sabes dónde estaba y qué pasaba. Si hace falta, manda a revisar el equipo.',
        },
      ],
    },
  ],
};
