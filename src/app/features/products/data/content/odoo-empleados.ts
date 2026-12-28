import { DocSection, ManualScreenshot, Product } from '../../../../shared/models/product.model';

/**
 * Empleados con Contratos, tal como funciona hoy en producción (Odoo 18 + hr_estevez 0.11.84).
 * Fuentes: menús y configuración de producción leídos en modo solo lectura, las pantallas reales
 * (capturas con datos ficticios) y la especificación del módulo (hr_estevez/docs/spec.md). Solo
 * se afirma lo confirmado; las dudas abiertas para RH están en docs/revision-final-rh.md.
 */

const EM = 'products/odoo/empleados';

/** Capturas que se usan en más de un lugar (documentación y manual). */
const SHOT = {
  tablero: {
    src: `${EM}/rh/01-tablero.webp`,
    width: 1394,
    height: 1754,
    alt: 'Tablero de Empleados: tarjetas del mes, Requiere atención y la tendencia de rotación y plantilla',
    hiDpi: true,
    markers: [
      { x: 74.4, y: 2.6, w: 49, h: 3, label: 'Filtrar por Empresa y Dirección' },
      { x: 66.5, y: 11.1, w: 32, h: 9, label: 'Contratos por vencer y vencidos' },
      { x: 17, y: 20.6, w: 32, h: 3.8, label: 'Requiere atención' },
      { x: 17, y: 30.2, w: 32, h: 9, label: 'Rotación del periodo' },
      { x: 33.5, y: 51, w: 64.8, h: 31, label: 'Altas contra bajas por mes' },
      { x: 25.3, y: 80.8, w: 48.3, h: 26.7, label: '¿Por qué se van?' },
    ],
  },
  ficha: {
    src: `${EM}/rh/03-ficha.webp`,
    width: 1394,
    height: 854,
    alt: 'Ficha del empleado: encabezado con foto, etiquetas y fechas clave, y las tarjetas Datos del empleado y Puesto y organización',
    hiDpi: true,
    markers: [
      { x: 34.4, y: 34.2, w: 33.3, h: 7.4, label: 'Estado, número, antigüedad y proyecto' },
      { x: 83.8, y: 27.9, w: 24.6, h: 24.8, label: 'Fechas clave' },
      { x: 73, y: 63.1, w: 46.2, h: 38, label: 'Puesto y organización' },
      { x: 14.5, y: 9.8, w: 13.2, h: 4.4, label: 'Generar documento' },
      { x: 93.6, y: 9.8, w: 8.5, h: 4.4, label: 'Dar de baja' },
      { x: 48.4, y: 2.9, w: 40, h: 4.4, label: 'Contratos, Organigrama, Documentos y WhatsApp' },
    ],
  },
  laboral: {
    src: `${EM}/rh/04-informacion-laboral.webp`,
    width: 1298,
    height: 618,
    alt: 'Pestaña Información Laboral: trayectoria, ubicación y patrón, contacto laboral, nómina y horario e información bancaria',
    hiDpi: true,
    markers: [
      { x: 24.8, y: 22.4, w: 49.5, h: 25, label: 'Trayectoria en la empresa' },
      { x: 47.2, y: 27.1, w: 2.6, h: 4.4, label: 'Corregir el puesto (lápiz)' },
      { x: 75.3, y: 36, w: 49.5, h: 52.2, label: 'Ubicación y patrón' },
      { x: 75.3, y: 80.3, w: 49.5, h: 31.4, label: 'Información bancaria' },
    ],
  },
  contratos: {
    src: `${EM}/contratos/01-lista-contratos.webp`,
    width: 1394,
    height: 854,
    alt: 'Lista de contratos agrupada por estado: Nuevo, En proceso, Vencido y Cancelado',
    hiDpi: true,
    markers: [
      { x: 7.7, y: 19.1, w: 13.4, h: 15, label: 'Contratos agrupados por estado' },
      { x: 88.2, y: 9.4, w: 7, h: 4.4, label: 'Vencimiento' },
      { x: 39.9, y: 3, w: 7.6, h: 3.6, label: 'Agrupado por Estado' },
    ],
  },
  porVencer: {
    src: `${EM}/contratos/02-por-vencer.webp`,
    width: 1394,
    height: 954,
    alt: 'Contrato en proceso con el aviso azul «Este contrato vence pronto» y los días para vencimiento',
    hiDpi: true,
    markers: [
      { x: 49.5, y: 22.6, w: 93.2, h: 4, label: 'Aviso: vence pronto' },
      { x: 73.3, y: 46.9, w: 45.6, h: 14.4, label: 'Vigencia y días para vencimiento' },
      { x: 33.8, y: 8.8, w: 11.4, h: 3.8, label: 'Cancelar Contrato' },
      { x: 84.8, y: 8.8, w: 25.9, h: 3.8, label: 'Estado del contrato' },
    ],
  },
  vencido: {
    src: `${EM}/contratos/03-vencido.webp`,
    width: 1394,
    height: 954,
    alt: 'Contrato vencido con la cinta VENCIDO y el aviso amarillo «Este contrato ya venció»',
    hiDpi: true,
    markers: [
      { x: 47.5, y: 22.6, w: 90, h: 4, label: 'Aviso: ya venció' },
      { x: 64.4, y: 50, w: 3, h: 3, label: 'Días para Vencimiento en negativo' },
      { x: 87.4, y: 8.8, w: 6.8, h: 3.8, label: 'Estado Vencido' },
    ],
  },
  final: {
    src: `${EM}/contratos/04-contrato-final.webp`,
    width: 1394,
    height: 954,
    alt: 'Contrato Final indeterminado en proceso, con la insignia «Contrato final · indeterminado» y sin fecha fin',
    hiDpi: true,
    markers: [
      { x: 10.5, y: 20.2, w: 15.3, h: 3.4, label: 'Contrato final · indeterminado' },
      { x: 31.5, y: 41, w: 30.5, h: 3.8, label: 'Tipo Indeterminado' },
      { x: 79.9, y: 37.5, w: 32.2, h: 3.8, label: 'Duración Indefinido, sin fecha fin' },
    ],
  },
  cancelado: {
    src: `${EM}/contratos/05-cancelado.webp`,
    width: 1394,
    height: 954,
    alt: 'Contrato cancelado con la cinta CANCELADO y el aviso «Ya se puede crear un contrato nuevo para este empleado»',
    hiDpi: true,
    markers: [
      { x: 45.5, y: 25.2, w: 86, h: 4.2, label: 'Ya se puede crear el contrato nuevo' },
      { x: 7.5, y: 20.2, w: 9.4, h: 3.4, label: 'Primer contrato' },
      { x: 92.4, y: 18.9, w: 10.6, h: 15.4, label: 'Cinta CANCELADO' },
    ],
  },
  firmado: {
    src: `${EM}/contratos/06-contrato-firmado.webp`,
    width: 1394,
    height: 1014,
    alt: 'Pestaña Contrato firmado con el archivo adjunto y el botón Ver',
    hiDpi: true,
    markers: [
      { x: 6.7, y: 72.7, w: 10.4, h: 4, label: 'Pestaña Contrato firmado' },
      { x: 71.8, y: 83.3, w: 4.8, h: 3.6, label: 'Ver dentro de Odoo' },
      { x: 90.7, y: 83.2, w: 7, h: 3.6, label: 'Reemplazar, descargar o quitar' },
    ],
  },
  convenio: {
    src: `${EM}/contratos/07-convenio-de-salida.webp`,
    width: 1394,
    height: 1014,
    alt: 'Pestaña Convenio de salida de un contrato, con el archivo subido y el recuadro para subir más',
    hiDpi: true,
    markers: [
      { x: 18.1, y: 81.2, w: 30.6, h: 6.6, label: 'Archivo subido: ver, descargar o quitar' },
      { x: 88.5, y: 89.7, w: 12, h: 3.6, label: 'Seleccionar archivos' },
      { x: 93.4, y: 73.8, w: 5.4, h: 3, label: 'Cuántos archivos hay' },
    ],
  },
  finiquito: {
    src: `${EM}/contratos/08-comprobantes-de-finiquito.webp`,
    width: 1394,
    height: 1014,
    alt: 'Pestaña Comprobantes de finiquito de un contrato, con el recuadro Seleccionar archivos',
    hiDpi: true,
  },
  direcciones: {
    src: `${EM}/organizacion/01-direcciones.webp`,
    width: 1394,
    height: 854,
    alt: 'Direcciones en tarjetas, cada una con su director y el botón con el número de Áreas',
    hiDpi: true,
  },
} satisfies Record<string, ManualScreenshot>;

/**
 * Sección de transición: mientras el sistema anterior (System) siga activo, algunos contratos,
 * actas y cursos llegan desde ahí. Cuando System se apague, basta con quitarla de `functionalDoc`.
 */
const SYSTEM_TRANSITION_SECTION: DocSection = {
  title: 'Transición: contratos y actas que vienen de System',
  summary:
    'Mientras System siga activo, los contratos, actas y cursos que se capturan allá llegan solos a Odoo y una parte de sus datos solo se cambia en System.',
  paragraphs: [
    'Cada 15 minutos Odoo trae de System los contratos, las actas administrativas y los cursos nuevos o que cambiaron, con su PDF firmado si ya lo tienen.',
    '**Contratos de System:** arriba del contrato aparece el aviso «Este contrato viene de System. Tipo, fechas y duración se cambian allá; sueldo, banco y documentos, aquí.» y el campo «Contrato en System» con su número. El empleado, el tipo, el inicio, el fin y la duración se ven de solo lectura.',
    '**Actas de System:** en la pestaña Actas Administrativas llevan la marca «System», no se editan ni se borran en Odoo, y en lugar de «Descargar» ofrecen el PDF firmado que trajo System («Sin PDF» si allá no lo han subido).',
    'Lo que no se pudo aplicar (por ejemplo, un contrato que se encimaría con uno en proceso del mismo empleado) queda en Empleados → Configuración → Empleado → **System incidents** y se reintenta solo en cada corrida.',
  ],
  callouts: [
    {
      kind: 'warning',
      text: 'Sección temporal: describe la convivencia con System mientras siga activo. El flujo oficial es el de Odoo.',
    },
  ],
};

export const ODOO_EMPLEADOS: Product = {
  slug: 'odoo-empleados',
  familySlug: 'odoo-erp',
  moduleName: 'Empleados',
  moduleSummary:
    'Expediente completo de cada trabajador, contratos con sus vencimientos, actas administrativas, altas y bajas, y el Tablero de Empleados.',
  moduleIcon: 'identification',
  moduleStage: 'Expediente',
  name: 'Odoo ERP · Empleados',
  shortDescription:
    'Cómo llevar el expediente, los contratos, las actas y las altas y bajas del personal en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.webp',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es Empleados?',
      summary:
        'Es el expediente de cada trabajador: sus datos, su puesto, su contrato, sus actas y su historia en la empresa, en una sola ficha.',
      paragraphs: [
        'Cada persona que trabaja en el grupo tiene una **ficha de empleado**. Ahí vive todo: sus datos laborales y personales, su lugar en la organización, sus vacaciones y permisos, sus actas administrativas, sus cursos y su acceso al ERP.',
        'Los **contratos** se llevan en el mismo módulo: Odoo calcula cuándo vence cada uno, avisa cuando falta poco y no deja tener dos contratos abiertos a la vez.',
        'El **Tablero de Empleados** resume la plantilla del mes (altas, bajas, contratos por vencer y vencidos, cumpleaños) y su tendencia (rotación y antigüedad). Cada cifra se puede tocar para ver a las personas.',
      ],
      items: [
        'Empleados → **Dashboard**: el Tablero de Empleados.',
        'Empleados → **Empleados**: la lista de todo el personal, con filtros por empresa, establecimiento y área.',
        'Empleados → **Contratos**: los contratos de los empleados activos, agrupados por estado.',
        'Empleados → **Direcciones**, **Áreas**, **Departamentos** y **Puestos de trabajo**: la organización de la empresa.',
        'Empleados → **Reportes → Reporte Empleados**: un Excel con los datos que elijas.',
        'Empleados → **Configuración**: registros patronales, ocupaciones, tipos de licencia, tipos de incapacidad, personas de la DC-3 y las incidencias de System.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'Carlos Ramírez entra como Auxiliar en Construcción. RH lo da de alta, llena su ficha y le crea su primer contrato de 30 días («Contrato Inicial»). Dos semanas antes de que venza, el Tablero lo cuenta en «Contratos por vencer» y el contrato muestra «Este contrato vence pronto». RH cancela ese contrato y le hace el siguiente («Contrato 2»).',
        },
      ],
    },
    {
      title: 'Quién hace qué',
      summary: 'Recursos Humanos administra todo; los demás solo consultan lo que les corresponde.',
      tables: [
        {
          title: 'Roles de Empleados',
          columns: ['Rol', 'Quién es en Odoo', 'Qué puede hacer'],
          rows: [
            {
              cells: [
                'Recursos Humanos (Gestión de Talento)',
                'Roles «RH – Auxiliar de Gestión de Talento» y «RH – Coordinación y Gerencia de Talento»',
                'Todo: altas, fichas, contratos, actas, bajas, documentos del expediente, organización, Tablero y reportes.',
              ],
            },
            {
              cells: [
                'Dirección y TI – Desarrollo',
                'Roles «Dirección» y «TI – Desarrollo de software»',
                'Lo mismo que Recursos Humanos.',
              ],
            },
            {
              cells: [
                'Consulta de empleados (Atracción de talento)',
                'Rol con «Empleados: solo consulta»',
                'Ver la lista y el Directorio, y en la ficha solo Información Laboral e Información Personal, en modo lectura. No ve contratos, actas ni el historial de altas y bajas.',
              ],
            },
            {
              cells: [
                'Cualquier empleado con usuario',
                'Rol «Empleado» y similares',
                'Ver el Directorio y la ficha pública de sus compañeros (solo datos laborales: puesto, organización, correo y celular laboral) y su organigrama.',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Si alguien ve en Empleados solo «Empleados» y «Directorio», no es un error: su rol es de consulta. Los menús Dashboard, Contratos, Direcciones, Áreas, Departamentos, Puestos de trabajo y Reportes son de Recursos Humanos.',
        },
      ],
    },
    {
      title: 'Cómo está organizada la empresa',
      summary:
        'Cuatro niveles, de lo más grande a lo más pequeño: Dirección → Área → Departamento → Puesto de trabajo.',
      paragraphs: [
        'Cada empleado pertenece a una **Dirección**, dentro de ella a un **Área**, dentro del Área a un **Departamento**, y ocupa un **Puesto de trabajo**. En la ficha se eligen en ese orden: al elegir la Dirección se muestran solo sus Áreas, y al elegir el Área, solo sus Departamentos.',
      ],
      tables: [
        {
          title: 'Niveles de la organización',
          columns: ['Nivel', 'Ejemplo', 'Menú', 'Qué muestra'],
          rows: [
            {
              cells: [
                'Dirección',
                'Dirección de Construcción',
                'Empleados → Direcciones',
                'Tarjetas con el director y un botón con cuántas Áreas tiene.',
              ],
            },
            {
              cells: [
                'Área',
                'Construcción',
                'Empleados → Áreas',
                'Tarjetas con cuántos empleados tiene cada Área.',
              ],
            },
            {
              cells: [
                'Departamento',
                'Infraestructura de Fibra Óptica',
                'Empleados → Departamentos',
                'Tarjetas con su responsable y el botón «Empleados» que abre a su gente.',
              ],
            },
            {
              cells: [
                'Puesto de trabajo',
                'Auxiliar, Chofer, Líder de Taller',
                'Empleados → Puestos de trabajo',
                'Lista con Área, Departamento, plazas objetivo, postulaciones y si está publicado.',
              ],
            },
          ],
        },
      ],
      items: [
        '**Empresa** es el patrón que contrata y **Establecimiento** el lugar donde la persona trabaja de verdad (por ejemplo, Estevez.Jor contrata a alguien que trabaja en Kuali Digital). Se filtran por separado.',
        'Si el jefe inmediato de alguien se da de baja, la ficha de esa persona se queda sin jefe y guarda el «Puesto del jefe a reemplazar». Quien llegue a ese puesto en la misma Área y empresa pasa a ser su jefe solo.',
      ],
      screenshots: [SHOT.direcciones],
    },
    {
      title: 'La ficha del empleado',
      summary:
        'Arriba, quién es y lo más importante de un vistazo; abajo, pestañas con todo su expediente.',
      paragraphs: [
        '**Encabezado:** foto, nombre y puesto, y etiquetas rápidas (Activo o Baja, número de empleado, antigüedad, proyecto y etiquetas). A la derecha, **Fechas clave**: sus próximas vacaciones, su cumpleaños, su próximo aniversario (con los días de vacaciones que gana) y el fin de su contrato, cada una con cuántos días faltan.',
        '**Botones de arriba:** «contratado desde …» abre sus contratos; además Organigrama, Documentos (su expediente de archivos), WhatsApp (con su celular laboral o, si no hay, el personal) y Más. En la barra: **Generar documento** y, a la derecha en rojo, **Dar de baja**.',
        '**Dos tarjetas:** «Datos del empleado» (Nombres, Apellidos, Número de Empleado, Proyecto, Etiquetas y Ocupación) y «Puesto y organización» (Empresa, Dirección, Área, Departamento, Puesto de trabajo y Jefe Inmediato).',
      ],
      tables: [
        {
          title: 'Pestañas de la ficha',
          columns: ['Pestaña', 'Qué tiene'],
          rows: [
            {
              cells: [
                'Información Laboral',
                'Trayectoria en la empresa (cada puesto con sus fechas), Ubicación y patrón (fecha de ingreso, fecha de alta en el IMSS, patrón, establecimiento y registro patronal), Contacto laboral, Nómina y horario e Información bancaria.',
              ],
            },
            {
              cells: [
                'Información Personal',
                'La barra «Expediente al N %» con los datos que faltan, Identificación (RFC, CURP, NSS, nacimiento…), Domicilio y contacto, Contactos de emergencia y situación familiar, Educación, Licencia de manejo y Habilidades.',
              ],
            },
            {
              cells: [
                'Vacaciones · Permisos · Incapacidades',
                'Su saldo, periodos, calendario y solicitudes. Se explican en el manual de Tiempo personal.',
              ],
            },
            {
              cells: [
                'Actas Administrativas',
                'Cuántas actas tiene, de qué tipo, y el historial con el acta firmada de cada una.',
              ],
            },
            {
              cells: ['Cursos', 'Los cursos que tiene asignados, su avance y su constancia DC-3.'],
            },
            { cells: ['Asistencia', 'Sus registros de entrada y salida (manual de Asistencia).'] },
            {
              cells: [
                'Ajustes',
                'Cuenta y acceso (tipo de empleado, usuario del ERP, número de empleado) y Aprobadores (quién aprueba su tiempo personal y quién revisa su asistencia).',
              ],
            },
          ],
        },
      ],
      screenshots: [SHOT.ficha, SHOT.laboral],
    },
    {
      title: 'Datos sensibles y quién los ve',
      summary:
        'Lo personal (RFC, CURP, NSS, domicilio, documentos, contratos y actas) solo lo ve Recursos Humanos y la propia persona.',
      items: [
        'La pestaña **Información Personal**, los **contratos**, las **actas** y el historial de **altas y bajas** solo los ve Recursos Humanos (y Dirección y TI – Desarrollo).',
        'Los **archivos del expediente** (INE, CURP, comprobantes…) solo los abre RH. Para los demás no aparecen.',
        'Quien no es de RH ve la **ficha pública**: puesto, organización, correo y celular laboral, trayectoria y organigrama. Nunca ve datos personales ni cumpleaños.',
        'La consulta de Atracción de talento lee datos laborales y personales para su trabajo, pero no puede cambiar nada ni ver contratos ni actas.',
      ],
    },
    {
      title: 'Contratos: cómo funcionan',
      summary:
        'Cada empleado tiene un solo contrato abierto a la vez; Odoo calcula su fin, avisa cuando va a vencer y pide cancelarlo antes de hacer el siguiente.',
      paragraphs: [
        'Un contrato guarda el **tipo** (Determinado o Indeterminado), la **fecha de inicio**, la **duración** y la **fecha de fin**. Los datos del puesto (Puesto, Dirección, Área, Departamento, Ubicación y Tipo de nómina) se copian solos de la ficha del empleado, y el banco, la cuenta y la CLABE, del contrato anterior.',
        '**Solo un contrato a la vez:** mientras el contrato actual esté Nuevo, En proceso o Vencido, Odoo no deja crear otro. Para renovar se **cancela** el actual y después se crea el nuevo.',
      ],
      tables: [
        {
          title: 'Estados de un contrato',
          columns: ['Estado', 'Qué significa', 'Qué sigue'],
          rows: [
            {
              tone: 'neutral',
              cells: [
                'Nuevo',
                'Estado de inicio de Odoo; aquí casi no se ve, porque al guardar el contrato nace En proceso.',
                'Si el contrato se crea con la fecha fin ya pasada, nace Vencido.',
              ],
            },
            {
              tone: 'info',
              cells: [
                'En proceso',
                'Es el contrato vigente del empleado.',
                'Con 15 días o menos para terminar muestra «Este contrato vence pronto». Al llegar la fecha fin pasa a Vencido.',
              ],
            },
            {
              tone: 'warning',
              cells: [
                'Vencido',
                'Ya pasó su fecha fin y no se ha renovado.',
                'Se cancela y se crea el nuevo. Odoo avisa cada día a Gestión de Talento cuántos contratos vencidos hay.',
              ],
            },
            {
              tone: 'danger',
              cells: [
                'Cancelado',
                'Se cerró a mano (renovación o baja del empleado).',
                '«Ya se puede crear un contrato nuevo para este empleado». No aparece en el menú Contratos.',
              ],
            },
          ],
        },
        {
          title: 'Duración del contrato',
          columns: ['Duración', 'Fecha fin', 'Cuándo se usa'],
          rows: [
            {
              cells: [
                '30, 60, 90 o 180 Días',
                'Inicio + esos días',
                'Contratos de prueba y renovaciones cortas.',
              ],
            },
            {
              cells: [
                '1 Año · 2 Años',
                'Inicio + uno o dos años',
                'Contratos largos por tiempo determinado.',
              ],
            },
            {
              cells: [
                'Indefinido',
                'Sin fecha fin',
                'Con tipo Indeterminado: es el «Contrato Final». Nunca vence; solo se cancela.',
              ],
            },
            {
              cells: [
                'Personalizado',
                'La que escribas',
                'Se pone solo si cambias la fecha fin a mano a una que no coincide con la duración.',
              ],
            },
          ],
        },
        {
          title: 'Nombres automáticos',
          columns: ['Nombre', 'Cuándo', 'Insignia en el contrato'],
          rows: [
            {
              cells: ['Contrato Inicial', 'El primer contrato del empleado.', '«Primer contrato»'],
            },
            { cells: ['Contrato 2, Contrato 3…', 'Cada renovación, en orden.', '—'] },
            {
              cells: [
                'Contrato Final',
                'Cuando el tipo es Indeterminado.',
                '«Contrato final · indeterminado»',
              ],
            },
          ],
        },
      ],
      items: [
        'En la lista, la columna **Vencimiento** dice «Vence en N días», «Vence mañana», «Vence hoy», «Venció hace N días» o «Sin vencimiento»: en naranja si faltan 15 días o menos y en rojo si ya venció.',
        'El menú Contratos no muestra contratos cancelados ni de empleados dados de baja.',
        'Un contrato que se crea con la fecha fin ya pasada nace Vencido.',
        'Al dar de baja a un empleado, sus contratos Nuevos, En proceso o Vencidos pasan a Cancelado solos.',
      ],
      callouts: [
        {
          kind: 'warning',
          text: 'Si intentas crear un contrato con uno abierto, Odoo responde: «No se puede crear un contrato nuevo para {empleado}: su contrato actual «Contrato N» está en proceso. Cancela ese contrato primero y después crea el nuevo.»',
        },
        {
          kind: 'tip',
          text: 'Un contrato indefinido no se puede marcar como Vencido: Odoo responde «un contrato indefinido no vence. Si terminó la relación laboral, cancélalo con «Cancelar Contrato».»',
        },
      ],
      screenshots: [SHOT.contratos, SHOT.porVencer, SHOT.final],
    },
    {
      title: 'Documentos del contrato y del expediente',
      summary:
        'Odoo genera los documentos en Word con los datos de la ficha, y guarda los firmados en el contrato o en el expediente.',
      tables: [
        {
          title: 'Documentos que genera Odoo',
          columns: ['Documento', 'Dónde se genera', 'Para qué'],
          rows: [
            {
              cells: [
                'Carta Patronal',
                'Ficha → Generar documento',
                'Constancia de empleo (trámites bancarios o de vivienda).',
              ],
            },
            {
              cells: [
                'Contrato',
                'Ficha → Generar documento',
                'Formato «Contrato por obra determinada» con los datos del empleado; el sueldo y el beneficiario quedan en blanco para llenarse a mano.',
              ],
            },
            {
              cells: [
                'Oficio de Remisión',
                'Ficha → Generar documento',
                'Oficio de remisión del empleado.',
              ],
            },
            {
              cells: [
                'Convenio de Salida',
                'Ficha → Generar documento',
                'Convenio de terminación laboral. Firmado, se sube al contrato (pestaña Convenio de salida).',
              ],
            },
            {
              cells: [
                'Generar Contrato · Addendum',
                'Botones del contrato',
                'El contrato y sus modificaciones en Word (.docx).',
              ],
            },
          ],
        },
        {
          title: 'Dónde se guarda cada documento firmado',
          columns: ['Pestaña del contrato', 'Qué se sube', 'Cuántos archivos'],
          rows: [
            {
              cells: [
                'Contrato firmado',
                'El contrato firmado por el empleado.',
                'Uno (se puede reemplazar)',
              ],
            },
            { cells: ['Convenio de salida', 'El convenio firmado y sus anexos.', 'Varios'] },
            {
              cells: [
                'Comprobantes de finiquito',
                'Transferencias, recibos firmados y cualquier comprobante del pago del finiquito.',
                'Varios',
              ],
            },
          ],
        },
      ],
      items: [
        '**Expediente de archivos:** el botón **Documentos** de la ficha abre la lista de documentos que pide RH (INE, CURP, comprobantes, constancias…), con «N de 23 entregados», el estado de cada uno (Entregado o Falta), la fecha de carga y el botón **Descargar expediente (PDF)**, que junta todos en un solo PDF.',
        'El filtro «Expediente incompleto» de la lista de empleados usa los cinco documentos básicos: INE Frente/Reverso, CURP, Constancia de situación fiscal (SAT), Comprobante de Número de Seguridad Social y Comprobante de domicilio.',
        'Los archivos se ven dentro de Odoo (sin abrir otra pestaña del navegador). En la lista de contratos, el ojo de la primera columna abre el contrato firmado sin entrar al contrato.',
      ],
      screenshots: [SHOT.firmado],
    },
    {
      title: 'Alta, cambio de puesto y baja',
      summary:
        'El alta crea la ficha; el puesto se cambia en la misma ficha y queda en la trayectoria; la baja archiva al empleado y cierra lo que tenía abierto.',
      paragraphs: [
        '**Alta:** Empleados → Nuevo. Al guardar, Odoo pregunta «¿Estás seguro de que deseas guardar un empleado nuevo?». Si no se captura número de empleado, Odoo le asigna el siguiente de su empresa (5 dígitos). Los nombres escritos todo en mayúsculas o en minúsculas se guardan en formato Nombre Propio («CATALINA» → «Catalina»).',
        '**Cambio de puesto:** se cambia «Puesto de trabajo» en la tarjeta Puesto y organización y se guarda. La trayectoria (Información Laboral) agrega el puesto nuevo como actual desde ese día y cierra el anterior. RH puede corregir una fecha o un puesto con el lápiz, o borrar un cambio equivocado con el basurero.',
        '**Baja:** el botón rojo **Dar de baja** abre «Archivar Empleado» con la fecha, el tipo de baja, si es viable recontratarlo y el motivo. Al confirmar, el empleado queda archivado (etiqueta «Baja» y cinta ARCHIVADO).',
        '**Reingreso:** en un empleado dado de baja aparecen **Dar de alta** (pide fecha y motivo) e **Historial Altas/Bajas**.',
      ],
      tables: [
        {
          title: 'Qué pasa al dar de baja',
          columns: ['Qué', 'Qué hace Odoo'],
          rows: [
            { cells: ['Contratos', 'Los Nuevos, En proceso o Vencidos pasan a Cancelado.'] },
            {
              cells: ['Usuario del ERP', 'Se desactiva (si no trabaja en otra empresa del grupo).'],
            },
            {
              cells: [
                'Su equipo',
                'Quienes lo tenían como jefe inmediato se quedan sin jefe, con el puesto a reemplazar guardado.',
              ],
            },
            {
              cells: [
                'Aprobaciones',
                'Quienes lo tenían como aprobador de tiempo personal pasan a su jefe directo; el de asistencia queda vacío para que RH lo asigne.',
              ],
            },
            {
              cells: [
                'Tablero',
                'Cuenta en «Bajas del mes» y en la rotación, con su tipo de baja.',
              ],
            },
          ],
        },
        {
          title: 'Tipos de baja',
          columns: ['Tipo de Baja', 'En el Tablero cuenta como'],
          rows: [
            { cells: ['Renuncia Voluntaria', 'Voluntaria'] },
            { cells: ['Abandono', 'Voluntaria'] },
            { cells: ['Término de Contrato', 'Fin de contrato'] },
            { cells: ['Despido por Faltas Injustificadas', 'Involuntaria'] },
            { cells: ['Despido por Bajo Desempeño', 'Involuntaria'] },
            { cells: ['Despido por Falta de Probidad', 'Involuntaria'] },
          ],
        },
      ],
    },
    {
      title: 'Actas administrativas',
      summary:
        'Documentan una falta del trabajador con el artículo 47 de la Ley Federal del Trabajo; se imprimen, se firman y se suben firmadas.',
      paragraphs: [
        'Se registran en la pestaña **Actas Administrativas** de la ficha con **Nueva acta**: tipo de acta, cuándo ocurrió, los hechos y la fracción del artículo 47 (Odoo sugiere una según el tipo y escribe su texto completo).',
        'Después se descarga el formato, el empleado lo firma y RH sube el escaneo con **Subir firmada** (PDF, JPG o PNG). Mientras no se sube, el acta dice «Firma pendiente».',
      ],
      tables: [
        {
          title: 'Tipos de acta',
          columns: ['Tipo de acta', '¿Tiene formato para imprimir?'],
          rows: [
            { cells: ['Velocidad', 'Sí'] },
            { cells: ['Faltas', 'Sí'] },
            { cells: ['Estado de ebriedad', 'Sí'] },
            { cells: ['Bajo desempeño', 'Sí'] },
            { cells: ['Consumo de sustancias', 'No («Sin formato»): se sube firmada igual'] },
            { cells: ['Falta de probidad', 'No («Sin formato»): se sube firmada igual'] },
          ],
        },
      ],
      items: [
        'Arriba de la pestaña: «Actas en total» desde el ingreso, las de los «Últimos 12 meses» y cuántas hay «Por tipo».',
        'Al tocar un acta del historial se abre con todo lo capturado: tipo, fecha y hora, artículo y fracción, los hechos completos, quién la registró y el estado del acta firmada.',
        'La hora del acta impresa es la hora local del empleado.',
      ],
    },
    {
      title: 'Tablero de Empleados',
      summary:
        'Una sola pantalla con cómo está la plantilla este mes y hacia dónde va; cada cifra abre la lista de personas.',
      paragraphs: [
        'Empleados → **Dashboard**. Arriba se filtra por **Empresa** y **Dirección**; los filtros aplican a todo el tablero.',
      ],
      tables: [
        {
          title: 'Qué muestra el Tablero',
          columns: ['Bloque', 'Indicador', 'Qué cuenta'],
          rows: [
            {
              cells: [
                'Este mes',
                'Plantilla activa',
                'Empleados activos hoy, y cuánto cambió en los últimos 12 meses.',
              ],
            },
            { cells: ['Este mes', 'Altas del mes', 'Personas con fecha de ingreso en el mes.'] },
            { cells: ['Este mes', 'Bajas del mes', 'Bajas registradas en el mes.'] },
            {
              cells: [
                'Este mes',
                'Contratos por vencer',
                'Contratos en proceso que vencen en los próximos 30 días.',
              ],
            },
            {
              cells: [
                'Este mes',
                'Contratos vencidos',
                'Empleados activos cuyo último contrato venció y no se ha renovado.',
              ],
            },
            { cells: ['Este mes', 'Cumpleaños', 'Quién cumple años en el mes.'] },
            {
              cells: [
                'Requiere atención',
                'Alertas',
                'Lo pendiente, por ejemplo «N empleados activos sin contrato vigente».',
              ],
            },
            { cells: ['Tendencia', 'Rotación', 'Bajas del periodo entre la plantilla promedio.'] },
            {
              cells: [
                'Tendencia',
                'Rotación temprana',
                'Bajas con menos de 90 días de antigüedad entre el total de bajas.',
              ],
            },
            {
              cells: ['Tendencia', 'Antigüedad promedio', 'Años promedio de la plantilla activa.'],
            },
            {
              cells: [
                'Tendencia',
                'Movimiento de plantilla',
                'Altas contra bajas por mes y la plantilla al cierre de cada mes.',
              ],
            },
            {
              cells: [
                'Tendencia',
                'Antigüedad de la plantilla',
                'Cuántos empleados hay por rango de antigüedad.',
              ],
            },
            {
              cells: [
                'Tendencia',
                '¿Por qué se van? · ¿Dónde se van?',
                'Bajas por motivo y las áreas con más bajas y su rotación.',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Toca cualquier tarjeta o barra para ver a las personas: «Altas» y «Bajas» abren listas con fecha de ingreso, fecha de baja, días que duró y tipo de baja; «Cumpleaños» abre la lista por mes.',
        },
      ],
      screenshots: [SHOT.tablero],
    },
    SYSTEM_TRANSITION_SECTION,
    {
      title: 'Preguntas frecuentes',
      items: [
        '¿Por qué no me deja crear un contrato?: El empleado ya tiene uno Nuevo, En proceso o Vencido. Cancélalo con «Cancelar Contrato» y crea el nuevo.',
        '¿Por qué no veo un contrato en el menú Contratos?: Está cancelado o el empleado está dado de baja. Búscalo desde la ficha del empleado (botón de contratos).',
        '¿Por qué un contrato no tiene fecha fin?: Es indefinido (tipo Indeterminado y duración Indefinido). Nunca vence.',
        '¿Por qué alguien no tiene jefe inmediato?: Su jefe se dio de baja. La ficha muestra el «Puesto del jefe a reemplazar» y se llena sola cuando alguien ocupa ese puesto, o RH lo asigna a mano.',
        '¿Por qué una persona no puede entrar al ERP?: En Ajustes dice «Sin acceso al ERP». RH le crea su usuario con «Crear usuario».',
        '¿Por qué no puedo editar un acta o un contrato?: Viene de System; esos datos se cambian allá (ver «Transición»).',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Base: `hr` y `hr_contract` (Odoo 18). Extensión propia: `hr_estevez` (versión 0.11.84 en producción): ficha del empleado, organización de cuatro niveles, contratos, actas, altas y bajas, documentos del expediente, Tablero de Empleados, reporte Excel y la sincronización con System. Además `hr_drive_estevez` (copia de los expedientes a Google Drive) y `roles_permissions_estevez` (roles).',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.direction → hr.department (en pantalla «Área») → hr.area (en pantalla «Departamento») → hr.job: la organización.',
        'hr.employee: nombre en tres campos (Nombres, Apellido paterno y materno), datos fiscales (RFC, CURP, NSS), registro patronal, establecimiento, banco y CLABE, licencia y «Es conductor», historial de puestos (`hr.employee.job.history`) e historial de altas y bajas (`hr.employee.history`).',
        'hr.contract: `contract_duration`, `days_to_expiry`, `expiry_label`, `document_file` (contrato firmado), `exit_agreement_attachment_ids` (convenio de salida), `settlement_attachment_ids` (finiquito) y `system_ref` (contrato de System).',
        'hr.memorandum: acta administrativa con tipo, fecha, hechos, fracción del artículo 47 con su texto completo y el acta firmada.',
        'hr.employee.document: la lista de documentos del expediente de cada empleado.',
      ],
    },
    {
      title: 'Automatizaciones',
      items: [
        'Diario — estados de contratos (Odoo): vence los contratos en proceso con fecha fin cumplida, nunca los indefinidos.',
        'Diario — «Notificar Contratos Vencidos»: aviso al área de Gestión de Talento si hay contratos vencidos.',
        'Cada 15 minutos — traer de System contratos, actas y cursos.',
        'Al dar de baja: cancelar contratos, desactivar el usuario, reasignar aprobadores y quitar al jefe inmediato de su equipo.',
      ],
    },
    {
      title: 'Seguridad',
      items: [
        'Contratos, actas, préstamos e historial de altas y bajas: RH (administrador de Contratos) los lee y edita todos; cualquier otro usuario solo lee los suyos.',
        'Archivos del expediente: solo RH; para los demás no aparecen en búsquedas.',
        '«Empleados: solo consulta»: lee datos laborales y personales, sin escribir; la ficha solo muestra Información Laboral e Información Personal.',
        'Ficha pública (`hr.employee.public`): solo datos laborales.',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Ficha del empleado con expediente y trayectoria', tone: 'done' },
        { label: 'Contratos con vencimientos, avisos y documentos firmados', tone: 'done' },
        { label: 'Actas administrativas con acta firmada', tone: 'done' },
        { label: 'Alta, cambio de puesto, baja y reingreso', tone: 'done' },
        { label: 'Tablero de Empleados', tone: 'done' },
        {
          label: 'Convivencia con System',
          text: 'Temporal: contratos, actas y cursos de System llegan solos y una parte se cambia allá.',
          tone: 'partial',
        },
        {
          label: 'Préstamos y anticipos',
          text: 'El modelo existe, pero la pestaña está oculta en la ficha: hoy no se usa.',
          tone: 'pending',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Recursos Humanos', 'Consulta (Atracción)', 'Empleado'],
    rows: [
      { capability: 'Ver el Tablero de Empleados', values: ['Sí', '—', '—'] },
      {
        capability: 'Ver la lista de empleados y el Directorio',
        values: ['Sí', 'Sí', 'Directorio'],
      },
      { capability: 'Ver Información Personal', values: ['Sí', 'Sí, solo lectura', '—'] },
      { capability: 'Dar de alta, editar y dar de baja', values: ['Sí', '—', '—'] },
      { capability: 'Contratos', values: ['Ver, crear, cancelar y subir firmados', '—', '—'] },
      { capability: 'Actas administrativas', values: ['Registrar y subir firmadas', '—', '—'] },
      { capability: 'Documentos del expediente', values: ['Sí', '—', '—'] },
      { capability: 'Generar documentos (Carta Patronal…)', values: ['Sí', '—', '—'] },
      {
        capability: 'Organización (direcciones, áreas…)',
        values: ['Crear y editar', 'Ver', 'Ver'],
      },
    ],
  },
  userManual: [
    {
      id: 'rh-empleados',
      name: 'Recursos Humanos: empleados',
      summary:
        'Lleva el expediente de cada persona: alta, ficha, documentos, actas, ajustes y baja.',
      steps: [
        {
          title: 'Revisar el Tablero de Empleados',
          summary: 'Tu punto de partida: qué cambió este mes y qué requiere atención.',
          description: [
            'Abre Empleados → **Dashboard**. Elige la **Empresa** y la **Dirección** si quieres ver solo una parte.',
            'Revisa **Este mes**: Plantilla activa, Altas, Bajas, Contratos por vencer, Contratos vencidos y Cumpleaños.',
            'En **Requiere atención** aparece lo pendiente, por ejemplo «N empleados activos sin contrato vigente». Tócalo para ver a quiénes.',
            'Abajo, **Tendencia**: rotación, rotación temprana, antigüedad, movimiento de plantilla y por qué y dónde se van.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Empieza la semana por «Contratos por vencer»: son los que tienes que renovar en los próximos 30 días.',
            },
          ],
          screenshots: [SHOT.tablero],
        },
        {
          title: 'Buscar y filtrar empleados',
          summary: 'La lista tiene filtros pensados para el trabajo de RH.',
          description: [
            'Abre Empleados → **Empleados**. Cambia a vista de lista con el botón de la derecha si quieres ver más columnas.',
            'Panel izquierdo: filtra por **Empresa**, **Establecimiento** y **Área**.',
            'En la búsqueda escribe un nombre, correo o número de empleado; también puedes buscar por RFC, CURP o NSS, Puesto, Jefe directo o Área.',
            'Menú **Filtros**: «Contrato por vencer», «Sin contrato vigente», «Expediente incompleto», «Sin jefe directo», «Sin NSS, RFC o CURP», «Sin registro patronal», «Licencia por vencer», «Mi equipo», «Mi área» y «Bajas».',
          ],
          screenshots: [
            {
              src: `${EM}/rh/02-lista-empleados.webp`,
              width: 1394,
              height: 854,
              alt: 'Lista de empleados con el panel de Empresa, Establecimiento y Área',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Dar de alta a un empleado',
          summary: 'Capturas sus datos básicos y su lugar en la organización, y guardas.',
          description: [
            'En Empleados → Empleados presiona **Nuevo**.',
            'Llena **Nombres**, **Apellidos** (paterno y materno) y, si ya lo tienes, el **Número de Empleado** (si lo dejas vacío, Odoo pone el siguiente de su empresa).',
            'En **Puesto y organización** elige Empresa, Dirección, Área, Departamento, Puesto de trabajo y Jefe Inmediato.',
            'Presiona **Guardar** y confirma «¿Estás seguro de que deseas guardar un empleado nuevo?».',
            'Después completa sus pestañas (Información Laboral y Personal), sube sus **Documentos** y créale su primer contrato.',
          ],
          fields: [
            {
              name: 'Nombres y Apellidos',
              what: 'Como en su acta de nacimiento o INE.',
              required: true,
            },
            { name: 'Número de Empleado', what: 'Su número; vacío, Odoo asigna el siguiente.' },
            { name: 'Empresa', what: 'El patrón que lo contrata.', required: true },
            {
              name: 'Dirección, Área, Departamento',
              what: 'Su lugar en la organización, en ese orden.',
            },
            { name: 'Puesto de trabajo', what: 'El puesto que ocupa.' },
            { name: 'Jefe Inmediato', what: 'Su jefe directo.' },
          ],
          businessRules: [
            'Los nombres escritos todo en mayúsculas o en minúsculas se guardan como Nombre Propio.',
            'El número de empleado nunca se repite, aunque el último empleado esté dado de baja.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Leer la ficha del empleado',
          summary: 'Todo lo importante de la persona, en el encabezado y en dos tarjetas.',
          description: [
            'Arriba ves la foto, el nombre, el puesto y las etiquetas: Activo o Baja, número de empleado, antigüedad y proyecto.',
            '**Fechas clave**: el fin de su contrato, su cumpleaños y su próximo aniversario (con los días de vacaciones que gana), con cuántos días faltan.',
            'La tarjeta **Datos del empleado** y la tarjeta **Puesto y organización** se editan ahí mismo.',
            'Arriba a la derecha: **Generar documento** (Carta Patronal, Contrato, Oficio de Remisión y Convenio de Salida) y **Dar de baja**.',
          ],
          screenshots: [SHOT.ficha],
        },
        {
          title: 'Información Laboral y cambio de puesto',
          summary: 'Su trayectoria y los datos de nómina, patrón y banco.',
          description: [
            '**Trayectoria en la empresa**: cada puesto que ha tenido, con sus fechas. El actual dice «Actual» y el primero «Ingreso».',
            'Para **cambiar de puesto**, cambia «Puesto de trabajo» en la tarjeta Puesto y organización y guarda: la trayectoria agrega el puesto nuevo desde hoy.',
            'Para **corregir** un puesto o una fecha usa el **lápiz** del puesto; para quitar un cambio equivocado, el **basurero**.',
            'Revisa **Ubicación y patrón** (Fecha de Ingreso, Fecha alta IMSS, Ubicación laboral, Patrón, Establecimiento y Registro patronal), **Nómina y horario** e **Información bancaria** (Banco, CLABE y Número de cuenta).',
          ],
          businessRules: [
            'La CLABE es obligatoria si se captura un banco.',
            'El lápiz y el basurero de la trayectoria solo los ve RH de Gestión de Talento, Dirección y TI – Desarrollo.',
          ],
          screenshots: [SHOT.laboral],
        },
        {
          title: 'Información Personal y expediente',
          summary: 'Los datos personales, con una barra que te dice qué falta capturar.',
          description: [
            'Arriba, **Expediente al N %** y los datos que faltan («Faltan 4 datos por capturar»: correo personal, contacto de emergencia…).',
            'Tarjetas: **Identificación** (fecha de nacimiento, edad, género, RFC, CURP, NSS, clave de elector, Infonavit, nacionalidad y país de nacimiento), **Domicilio y contacto** (domicilio, correo y celular personal), **Contactos de emergencia** (dos, con parentesco y teléfono) con la **Situación familiar**, **Educación**, **Licencia de manejo** y **Habilidades**.',
            'Si la persona maneja vehículos de la empresa, captura su licencia (número, tipo, entidad y vencimiento, o «Licencia Permanente») y marca **Puede conducir (Vigiliner)**: así queda como conductor en Vigiliner.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Usa el filtro «Sin NSS, RFC o CURP» de la lista para encontrar a quién le faltan esos datos.',
            },
          ],
          screenshots: [
            {
              src: `${EM}/rh/05-informacion-personal.webp`,
              width: 1298,
              height: 1578,
              alt: 'Pestaña Información Personal con la barra Expediente al 69 % y las tarjetas de identificación, domicilio, emergencia, educación, licencia y habilidades',
              hiDpi: true,
              markers: [
                { x: 50, y: 7.3, w: 99.4, h: 6.8, label: 'Expediente al N % y lo que falta' },
                { x: 24.8, y: 27.3, w: 49.4, h: 31.5, label: 'Identificación' },
                { x: 60.2, y: 82.5, w: 17, h: 3, label: 'Puede conducir (Vigiliner)' },
              ],
            },
          ],
        },
        {
          title: 'Subir los documentos del expediente',
          summary: 'El botón Documentos de la ficha lleva la cuenta de lo entregado.',
          description: [
            'En la ficha presiona **Documentos**. Verás «N de 23 entregados» y cada documento con su estado: Entregado o Falta.',
            'En los que faltan usa **Subir archivo**; en los entregados tienes ver, descargar y reemplazar.',
            'Con **Descargar expediente (PDF)** obtienes todos los documentos en un solo PDF, en el orden de la lista.',
          ],
          businessRules: [
            'Reemplazar un archivo y cancelar no borra el anterior.',
            'Los PDF protegidos con contraseña se omiten del expediente y Odoo avisa cuáles.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Registrar una acta administrativa',
          summary: 'Nueva acta, se descarga, se firma y se sube firmada.',
          description: [
            'En la ficha, pestaña **Actas Administrativas**, presiona **Nueva acta**.',
            'Elige el **Tipo de acta**, la fecha y hora en «¿Cuándo ocurrió?» y escribe los **Hechos**: qué pasó, dónde, quién estuvo presente y qué se le indicó al trabajador.',
            'Revisa el **Fundamento legal**: Odoo sugiere la fracción del artículo 47 para ese tipo; puedes cambiarla.',
            'Presiona **Guardar y descargar** (o **Guardar acta**). Imprime el formato y que lo firme el empleado.',
            'En el historial, presiona **Subir firmada** y elige el escaneo. La etiqueta «Firma pendiente» desaparece y queda **Ver firmada**.',
          ],
          fields: [
            {
              name: 'Tipo de acta',
              what: 'Velocidad, Faltas, Estado de ebriedad, Consumo de sustancias, Falta de probidad o Bajo desempeño.',
              required: true,
            },
            { name: '¿Cuándo ocurrió?', what: 'Fecha y hora de los hechos.' },
            {
              name: 'Hechos',
              what: 'La descripción de lo que pasó; cada renglón queda como un párrafo del acta.',
              required: true,
            },
            { name: 'Fundamento legal', what: 'La fracción del artículo 47 de la LFT.' },
          ],
          callouts: [
            {
              kind: 'example',
              text: 'Jorge Hernández faltó cuatro días este mes sin permiso ni justificante. RH registra una acta de tipo Faltas con la fecha de la última falta, describe los hechos y presiona Guardar y descargar. Jorge la firma y RH sube el escaneo con Subir firmada.',
            },
            {
              kind: 'warning',
              text: 'Consumo de sustancias y Falta de probidad dicen «Sin formato»: no tienen formato para imprimir. Redáctala por fuera y sube el acta firmada igual.',
            },
          ],
          screenshots: [
            {
              src: `${EM}/rh/06-actas.webp`,
              width: 1314,
              height: 417,
              alt: 'Pestaña Actas Administrativas con el resumen por tipo y el historial con Ver firmada',
              hiDpi: true,
              markers: [
                { x: 94.9, y: 47.4, w: 7.6, h: 7, label: 'Nueva acta' },
                { x: 91.3, y: 57.8, w: 9.6, h: 6.6, label: 'Ver firmada (o Subir firmada)' },
                { x: 50, y: 25.9, w: 99.4, h: 22.4, label: 'Resumen: total, 12 meses y por tipo' },
              ],
            },
          ],
        },
        {
          title: 'Ajustes: acceso al ERP y aprobadores',
          summary: 'Quién puede entrar al ERP y quién aprueba sus ausencias.',
          description: [
            '**Cuenta y acceso**: si dice «Sin acceso al ERP», presiona **Crear usuario** para que la persona pueda entrar, pedir vacaciones y permisos y tomar cursos.',
            '**Aprobadores**: en **Tiempo personal** pon a quien aprueba primero sus vacaciones y permisos (después aprueba RH); en **Asistencia**, a quien revisa sus registros (personal de Talento Humano).',
          ],
          screenshots: [
            {
              src: `${EM}/rh/07-ajustes.webp`,
              width: 1314,
              height: 303,
              alt: 'Pestaña Ajustes con Cuenta y acceso (Sin acceso al ERP, Crear usuario) y Aprobadores',
              hiDpi: true,
              markers: [
                { x: 44.1, y: 28.2, w: 8.6, h: 8.4, label: 'Sin acceso al ERP' },
                { x: 44.1, y: 54.5, w: 7.4, h: 9, label: 'Crear usuario' },
                {
                  x: 82.3,
                  y: 48.2,
                  w: 33,
                  h: 26,
                  label: 'Aprobadores de tiempo personal y asistencia',
                },
              ],
            },
          ],
        },
        {
          title: 'Dar de baja y de alta otra vez',
          summary:
            'Dar de baja archiva al empleado y cierra sus contratos; Dar de alta lo reincorpora.',
          description: [
            'En la ficha presiona **Dar de baja**. Se abre «Archivar Empleado».',
            'Llena **Fecha de Baja**, **Tipo de Baja**, **Posible Recontratación** (Viable o Inviable) y el **Motivo**, y presiona **Confirmar**.',
            'La ficha queda con la etiqueta «Baja» y la cinta ARCHIVADO. Sus contratos se cancelan y su usuario se desactiva.',
            'Para reincorporarlo, abre su ficha (filtro «Bajas») y presiona **Dar de alta**: pide la fecha y el motivo. **Historial Altas/Bajas** muestra todas sus entradas y salidas.',
          ],
          fields: [
            {
              name: 'Fecha de Baja',
              what: 'El último día de la relación laboral.',
              required: true,
            },
            {
              name: 'Tipo de Baja',
              what: 'Renuncia Voluntaria, Término de Contrato, Abandono o uno de los tres despidos.',
              required: true,
            },
            { name: 'Posible Recontratación', what: 'Viable o Inviable.' },
            { name: 'Motivo', what: 'Lo que pasó, en pocas palabras.' },
          ],
          businessRules: [
            'Si era jefe inmediato de alguien, su equipo se queda sin jefe hasta que alguien ocupe su puesto o RH asigne otro.',
          ],
          screenshots: [
            {
              src: `${EM}/rh/08-empleado-de-baja.webp`,
              width: 1394,
              height: 854,
              alt: 'Ficha de un empleado dado de baja con la cinta ARCHIVADO y los botones Historial Altas/Bajas y Dar de alta',
              hiDpi: true,
              markers: [
                { x: 17, y: 9.8, w: 6.8, h: 4.4, label: 'Dar de alta' },
                { x: 7.3, y: 9.8, w: 12.4, h: 4.4, label: 'Historial Altas/Bajas' },
                { x: 19.8, y: 32.2, w: 5, h: 3.6, label: 'Etiqueta Baja' },
                { x: 92.5, y: 21.3, w: 10.6, h: 17.2, label: 'Cinta ARCHIVADO' },
              ],
            },
            {
              src: `${EM}/rh/09-lista-bajas.webp`,
              width: 1394,
              height: 854,
              alt: 'Lista de bajas con fecha de ingreso, fecha de baja, días que duró y tipo de baja',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Organización: direcciones, áreas, departamentos y puestos',
          summary: 'Mantén al día los cuatro niveles de la empresa.',
          description: [
            '**Direcciones**: cada tarjeta muestra a su director y un botón con cuántas Áreas tiene (lo abre).',
            '**Áreas**: cada tarjeta muestra cuántos empleados tiene.',
            '**Departamentos**: cada tarjeta tiene el botón «Empleados» que abre a su gente.',
            '**Puestos de trabajo**: la lista con Área, Departamento, plazas objetivo, postulaciones y si está publicado en Reclutamiento.',
          ],
          screenshots: [
            SHOT.direcciones,
            {
              src: `${EM}/organizacion/02-areas.webp`,
              width: 1394,
              height: 854,
              alt: 'Áreas en tarjetas con el número de empleados de cada una',
              hiDpi: true,
            },
            {
              src: `${EM}/organizacion/03-departamentos.webp`,
              width: 1394,
              height: 854,
              alt: 'Departamentos en tarjetas con su responsable y el botón Empleados',
              hiDpi: true,
            },
            {
              src: `${EM}/organizacion/04-puestos.webp`,
              width: 1394,
              height: 854,
              alt: 'Lista de puestos de trabajo con Área, Departamento, Objetivo, Postulaciones y Publicado',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'rh-contratos',
      name: 'Recursos Humanos: contratos',
      summary:
        'Crea, renueva y cierra los contratos, y guarda el firmado, el convenio de salida y el finiquito.',
      steps: [
        {
          title: 'Ver los contratos y sus vencimientos',
          summary: 'Empleados → Contratos, agrupados por estado.',
          description: [
            'Abre Empleados → **Contratos**. La lista viene agrupada por **Estado**: Nuevo, En proceso, Vencido y Cancelado; despliega el grupo que necesites.',
            'La columna **Vencimiento** te dice cuánto falta: en naranja si faltan 15 días o menos, en rojo si ya venció.',
            'El ojo de la primera columna abre el contrato firmado sin entrar al contrato.',
            'También puedes ver los contratos de una persona desde su ficha, con el botón «contratado desde …».',
          ],
          screenshots: [SHOT.contratos],
        },
        {
          title: 'Crear el contrato',
          summary: 'Eliges tipo, inicio y duración; Odoo calcula el fin y pone el nombre.',
          description: [
            'Desde la ficha del empleado (botón de contratos) o desde Empleados → Contratos, presiona **Nuevo**.',
            'En **Datos del contrato** elige el **Tipo de contrato**: Determinado o Indeterminado. Revisa la **Fecha de Ingreso** (viene de la ficha).',
            'En **Vigencia** pon la **Fecha Inicio de Contrato** y elige la **Duración del Contrato**: Odoo calcula la **Fecha Fin de Contrato** y los **Días para Vencimiento**.',
            '**Puesto y adscripción** se llena solo con los datos de la ficha. Presiona **Guardar**.',
          ],
          fields: [
            {
              name: 'Tipo de contrato',
              what: 'Determinado (con fin) o Indeterminado (Contrato Final).',
              required: true,
            },
            {
              name: 'Fecha Inicio de Contrato',
              what: 'El primer día del contrato.',
              required: true,
            },
            {
              name: 'Duración del Contrato',
              what: '30, 60, 90 o 180 Días, 1 Año, 2 Años o Indefinido.',
            },
            {
              name: 'Fecha Fin de Contrato',
              what: 'La calcula Odoo; si la cambias, la duración pasa a Personalizado.',
            },
          ],
          tables: [
            {
              title: 'Nombre que pone Odoo',
              columns: ['Caso', 'Nombre'],
              rows: [
                { cells: ['Primer contrato del empleado', 'Contrato Inicial'] },
                { cells: ['Renovación', 'Contrato 2, Contrato 3…'] },
                { cells: ['Tipo Indeterminado', 'Contrato Final'] },
              ],
            },
          ],
          callouts: [
            {
              kind: 'example',
              text: 'Ana López entra el 1 de marzo. RH le crea un contrato Determinado de 30 Días: Odoo pone la Fecha Fin el 31 de marzo y lo nombra «Contrato Inicial», con la insignia «Primer contrato».',
            },
            {
              kind: 'warning',
              text: 'Si el empleado tiene un contrato abierto, Odoo no deja ni abrir el formulario: «No se puede crear un contrato nuevo para {empleado}: su contrato actual «…» está en proceso. Cancela ese contrato primero y después crea el nuevo.»',
            },
          ],
          screenshots: [SHOT.porVencer],
        },
        {
          title: 'Atender un contrato por vencer o vencido',
          summary:
            'El contrato te avisa con un recuadro de color; la renovación es cancelar y crear.',
          description: [
            'Con 15 días o menos, el contrato muestra en azul «**Este contrato vence pronto** (le quedan N días). Para renovarlo, cancélalo y crea el nuevo.»',
            'Si ya pasó la fecha fin, queda **Vencido**, con la cinta VENCIDO y el aviso amarillo «**Este contrato ya venció.** Para renovarlo, cancélalo con Cancelar Contrato y después crea el nuevo con Nuevo.»',
            'Decide con el jefe si se renueva. Si sí, sigue el paso «Renovar un contrato».',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'El Tablero cuenta los «Contratos por vencer» de los próximos 30 días y los «Contratos vencidos» sin renovar: revísalos cada semana.',
            },
          ],
          screenshots: [SHOT.porVencer, SHOT.vencido],
        },
        {
          title: 'Renovar un contrato',
          summary: 'Primero cancelas el contrato actual y después creas el siguiente.',
          description: [
            'Abre el contrato actual y presiona **Cancelar Contrato**. Confirma «¿Está seguro de que desea cancelar el contrato actual?».',
            'El contrato queda con la cinta CANCELADO y el aviso «Contrato cancelado. Ya se puede crear un contrato nuevo para este empleado.»',
            'Presiona **Nuevo** y crea el siguiente contrato: Odoo lo nombra «Contrato 2» (o el número que siga) y copia el banco, la cuenta y la CLABE del anterior.',
          ],
          businessRules: [
            'Un contrato cancelado ya no aparece en el menú Contratos, pero sigue en la ficha del empleado.',
            'Al dar de baja a un empleado, sus contratos se cancelan solos.',
          ],
          screenshots: [SHOT.cancelado],
        },
        {
          title: 'Contrato indefinido (Contrato Final)',
          summary: 'Tipo Indeterminado y duración Indefinido: nunca vence.',
          description: [
            'Crea el contrato con tipo **Indeterminado** y duración **Indefinido**. Odoo lo nombra «**Contrato Final**», le pone la insignia «Contrato final · indeterminado» y no le pone fecha fin.',
            'No se vence nunca: si terminó la relación laboral, se **cancela**.',
          ],
          screenshots: [SHOT.final],
        },
        {
          title: 'Generar el contrato y el addendum',
          summary: 'Los botones del contrato descargan el documento en Word.',
          description: [
            '**Generar Contrato** descarga el contrato en Word (.docx) con los datos del expediente.',
            '**Addendum** descarga la modificación del contrato en Word.',
            'Imprímelo, que lo firme el empleado y súbelo en la pestaña **Contrato firmado**.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Subir el contrato firmado',
          summary: 'La pestaña Contrato firmado guarda el documento y lo muestra dentro de Odoo.',
          description: [
            'Abre el contrato, pestaña **Contrato firmado**. Si dice «Pendiente · Aún no se adjunta el contrato firmado», adjunta el archivo.',
            'Ya adjunto dice «Adjunto · Contrato firmado», con **Ver** (lo abre dentro de Odoo), descargar y reemplazar.',
          ],
          screenshots: [SHOT.firmado],
        },
        {
          title: 'Convenio de salida y comprobantes de finiquito',
          summary: 'Cuando alguien se va, guardas su convenio firmado y el comprobante del pago.',
          description: [
            'Genera el convenio desde la ficha del empleado: **Generar documento → Convenio de Salida**. Fírmenlo.',
            'En el contrato, pestaña **Convenio de salida**, arrastra los archivos o usa **Seleccionar archivos**. Puedes subir varios (el convenio y sus anexos).',
            'En la pestaña **Comprobantes de finiquito** sube las transferencias, los recibos firmados y cualquier comprobante del pago.',
            'Cada archivo se ve como una tarjeta con su tipo, nombre, tamaño y fecha, con botones para verlo, descargarlo o quitarlo.',
          ],
          screenshots: [SHOT.convenio, SHOT.finiquito],
        },
      ],
    },
    {
      id: 'consulta-empleados',
      name: 'Consulta (Atracción de talento)',
      summary: 'Consulta los datos de los empleados sin poder cambiarlos.',
      steps: [
        {
          title: 'Consultar a un empleado',
          summary: 'Ves la lista y el Directorio, y en la ficha dos pestañas en modo lectura.',
          description: [
            'En Empleados solo verás **Empleados** y **Directorio**: los demás menús son de RH.',
            'Usa la búsqueda y el panel izquierdo (Empresa, Establecimiento, Área) para encontrar a la persona.',
            'En su ficha ves **Información Laboral** e **Información Personal**, sin botones y sin poder editar.',
          ],
          businessRules: ['Este rol no ve contratos, actas ni el historial de altas y bajas.'],
          screenshots: [
            {
              src: `${EM}/rh/02-lista-empleados.webp`,
              width: 1394,
              height: 854,
              alt: 'Lista de empleados con el panel de Empresa, Establecimiento y Área',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'empleado-directorio',
      name: 'Empleado',
      summary: 'Busca a tus compañeros y consulta su puesto y cómo contactarlos.',
      steps: [
        {
          title: 'Buscar a un compañero en el Directorio',
          summary: 'Puesto, área, correo y celular laboral de cualquier compañero.',
          description: [
            'Abre la app **Empleados**: entras al **Directorio**. Cada tarjeta muestra foto, nombre, puesto, empresa, área, celular y correo laboral.',
            'Al abrir una tarjeta ves su ficha pública: **Información laboral** (trayectoria y ubicación) y **Organigrama** (sus jefes hasta la dirección y su equipo directo).',
          ],
          businessRules: [
            'Solo se ven datos laborales: nunca RFC, CURP, domicilio, datos personales ni cumpleaños.',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Tus vacaciones, permisos e incapacidades se piden desde Tiempo personal → Mi tiempo personal (ver el manual de Tiempo personal).',
            },
          ],
          pendingScreenshots: true,
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'renovar-contrato',
      title: 'Renovar un contrato',
      featuredLabel: 'Renovar un contrato',
      role: 'Recursos Humanos',
      summary: 'Cancelar el contrato actual y crear el siguiente, sin errores.',
      steps: [
        {
          title: 'Encuentra los que vencen',
          description:
            'Empleados → Dashboard → «Contratos por vencer» (o el filtro «Contrato por vencer» de Empleados).',
        },
        {
          title: 'Cancela el actual',
          description:
            'Abre el contrato y presiona Cancelar Contrato. Confirma. Debe decir «Ya se puede crear un contrato nuevo para este empleado».',
        },
        {
          title: 'Crea el nuevo',
          description:
            'Presiona Nuevo, elige el tipo, la fecha de inicio y la duración, y guarda. Odoo lo nombra «Contrato N».',
        },
        {
          title: 'Guarda el firmado',
          description:
            'Generar Contrato, que lo firme el empleado y súbelo en la pestaña Contrato firmado.',
        },
      ],
    },
    {
      id: 'dar-de-baja',
      title: 'Dar de baja a un empleado',
      role: 'Recursos Humanos',
      summary: 'Archivar a quien deja la empresa y guardar su convenio y finiquito.',
      steps: [
        {
          title: 'Genera el convenio',
          description: 'Ficha del empleado → Generar documento → Convenio de Salida. Que lo firme.',
        },
        {
          title: 'Da de baja',
          description:
            'Dar de baja → Fecha de Baja, Tipo de Baja, Posible Recontratación y Motivo → Confirmar.',
        },
        {
          title: 'Sube los documentos',
          description:
            'En su último contrato: pestañas Convenio de salida y Comprobantes de finiquito.',
        },
      ],
    },
    {
      id: 'registrar-acta',
      title: 'Registrar una acta administrativa',
      role: 'Recursos Humanos',
      summary: 'Documentar una falta con el artículo 47 de la LFT y guardar el acta firmada.',
      steps: [
        {
          title: 'Abre la nueva acta',
          description: 'Ficha del empleado → pestaña Actas Administrativas → Nueva acta.',
        },
        {
          title: 'Llénala',
          description: 'Tipo de acta, ¿Cuándo ocurrió?, Hechos y la fracción del artículo 47.',
        },
        {
          title: 'Descarga y firma',
          description: 'Guardar y descargar; que la firme el empleado.',
        },
        {
          title: 'Sube la firmada',
          description: 'En el historial: Subir firmada (PDF, JPG o PNG).',
        },
      ],
    },
  ],
};
