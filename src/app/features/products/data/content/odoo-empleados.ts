import { Product } from '../../../../shared/models/product.model';

/** Empleados: expediente del trabajador, contratos, actas y organización. */
export const ODOO_EMPLEADOS: Product = {
  slug: 'odoo-empleados',
  familySlug: 'odoo-erp',
  moduleName: 'Empleados',
  moduleSummary:
    'Expediente completo del trabajador conforme a la ley mexicana: datos fiscales, contratos, vacaciones, actas y préstamos.',
  moduleIcon: 'identification',
  moduleStage: 'Expediente',
  name: 'Odoo ERP · Empleados',
  shortDescription:
    'Documentación funcional y técnica del módulo de Empleados en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.png',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es este módulo?',
      paragraphs: [
        'Es el módulo de Empleados de Odoo, ampliado por Estevez.Jor para llevar el expediente completo de cada trabajador conforme a la legislación laboral mexicana: datos personales y fiscales (RFC, CURP, NSS), estructura organizacional propia, contratos, vacaciones calculadas según la Ley Federal del Trabajo, actas administrativas, préstamos/anticipos y el ciclo de alta-cambios-baja.',
        'Cuando un postulante de Reclutamiento es contratado, se convierte en Empleado: conserva el mismo checklist de documentos y continúa su historial en este módulo.',
      ],
    },
    {
      title: 'Roles de usuario',
      items: [
        'Empleado (autoservicio): cualquier trabajador con usuario en el sistema. Ve su propia ficha, currículum y habilidades, y desde la app "Tiempo personal" solicita vacaciones o permisos y consulta sus periodos disponibles.',
        'Encargado de RRHH: administra el expediente completo de todos los empleados — altas, bajas, cambios de puesto, contratos, actas administrativas, préstamos, vacaciones y la estructura organizacional (Direcciones, Áreas, Puestos).',
        'Jefe directo / Aprobador: desde la app "Tiempo personal" (menú Gestión) aprueba o rechaza las solicitudes de vacaciones y permisos de la gente a su cargo.',
      ],
    },
    {
      title: 'Organización de la empresa',
      paragraphs: [
        'La jerarquía organizacional tiene un nivel adicional frente al Odoo estándar: Dirección (con un Director) → Departamento → Área (con un Coordinador) → Puesto de trabajo → Empleado. Cada Área puede tener además un Puesto de trabajo asociado.',
      ],
    },
    {
      title: 'Datos del expediente',
      paragraphs: [
        'El nombre del empleado se compone de tres campos separados (Nombres, Apellido Paterno, Apellido Materno) en vez de un único campo "Nombre", siguiendo la convención mexicana.',
      ],
      items: [
        'Identificación fiscal y de seguridad social: RFC, CURP, NSS, fecha de alta en el IMSS, establecimiento y "patrón" (razón social patronal) para nómina.',
        'Datos bancarios: banco, número de cuenta y CLABE — se copian automáticamente al generar un nuevo contrato para el mismo empleado.',
        'Licencia de conducir y bandera "Es conductor": si un empleado se marca como conductor, aparece un botón para abrir su ficha directamente en Vigiliner (el sistema de rastreo de flotillas).',
        'Contacto de emergencia (hasta dos contactos, con parentesco) y datos del cónyuge si aplica.',
        'El mismo checklist de documentos que en Reclutamiento (INE, CURP, comprobante de domicilio, IMSS, SAT, Infonavit, Fonacot, historia clínica, etc.) se gestiona desde el botón "Documentos" de la ficha del empleado.',
      ],
    },
    {
      title: 'Vacaciones y tiempo personal',
      paragraphs: [
        'Cada empleado acumula un periodo de vacaciones por año de antigüedad, con días de derecho calculados automáticamente según la tabla vigente de la Ley Federal del Trabajo (reforma 2022): 12 días al cumplir 1 año, 14 al 2º, 16 al 3º, 18 al 4º, 20 al 5º, y 2 días adicionales por cada 5 años más de antigüedad después del 5º.',
        'Al solicitar vacaciones que abarcan más días de los disponibles en el periodo más reciente, el sistema reparte automáticamente los días entre los periodos disponibles, empezando por el más antiguo.',
        '"Tiempo por Tiempo" (TXT) es la bolsa de tiempo compensatorio: se puede solicitar como un trámite propio o generarse automáticamente al aprobar una ausencia marcada como TXT.',
      ],
    },
    {
      title: 'Actas administrativas',
      paragraphs: [
        'Las Actas Administrativas documentan formalmente una falta del trabajador, citando el Artículo 47 de la Ley Federal del Trabajo y la fracción específica que aplica (de la I a la XV, incluida la XIV Bis). Al elegir la fracción, el sistema completa automáticamente el texto legal correspondiente.',
      ],
      items: [
        'Tipos con formato de impresión ya definido: Velocidad, Faltas, Estado de ebriedad y Bajo desempeño.',
        'Tipos capturables pero sin un formato de impresión específico todavía: Consumo de sustancias y Falta de probidad.',
      ],
    },
    {
      title: 'Préstamos y anticipos',
      paragraphs: [
        'Registra préstamos o anticipos de nómina: monto solicitado, plazo, tipo de descuento (semanal o quincenal) y fecha de inicio de cobro. El sistema calcula el saldo pendiente y genera un documento imprimible con el monto solicitado escrito en letra (formato de pagaré), tomando la cuenta bancaria del contrato vigente del empleado.',
      ],
    },
    {
      title: 'Ciclo de vida: alta, cambios y baja',
      items: [
        'Alta: se crea la ficha del empleado; opcionalmente se le crea un usuario de acceso al sistema (con invitación por correo si tiene email corporativo, o con una contraseña temporal de cambio obligatorio si solo tiene número de empleado).',
        'Cambio de puesto: un asistente registra el puesto anterior, el nuevo puesto y la fecha de cambio, dejando un historial consultable con evidencia adjunta (p. ej. la carta de promoción).',
        'Baja: un asistente pide fecha de baja, tipo (renuncia voluntaria, término de contrato, abandono, despido por faltas/bajo desempeño/falta de probidad) y si la recontratación es viable o no. El empleado se archiva y queda fuera de los listados activos.',
        'Reactivación: un asistente similar reincorpora a un empleado dado de baja, con fecha y motivo.',
      ],
    },
    {
      title: 'Documentos generados',
      items: [
        'Carta Patronal: constancia de empleo (usada típicamente para trámites bancarios o de vivienda).',
        'Convenio de Salida: convenio de terminación laboral.',
        'Oficio de Remisión.',
        'Contrato y Addendum: el contrato de trabajo y sus modificaciones, generados en Word (.docx) a partir de los datos del expediente.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Modelo de datos',
      items: [
        'hr.direction / hr.department / hr.area (custom): jerarquía organizacional propia — Dirección con Director, Departamento ligado a una Dirección, Área con Coordinador y opcionalmente un Puesto asociado.',
        'hr.employee (extendido): decenas de campos mexicanos (RFC, CURP, NSS, banco/CLABE, licencia de conducir, contacto de emergencia) más los campos calculados de vacaciones (años de servicio, días con derecho, tomados y disponibles) y las relaciones a memorandos, préstamos, periodos de vacaciones, historial de puesto y TXT.',
        'hr.contract (extendido): duración con cálculo automático de fecha fin, numeración automática por empleado ("Contrato 1", "Contrato 2"...), datos bancarios heredados del contrato anterior, y estado inicial "Cerrado" si la fecha fin ya venció al crearlo.',
        'hr.memorandum (Actas Administrativas): referencia a un catálogo cerrado de fracciones del Artículo 47 de la LFT, con su texto legal completo autocompletado.',
        'hr.loan (Préstamos y Anticipos), hr.vacation.period / hr.vacation.allocation (periodos de vacaciones y su distribución), hr.time.off.in.lieu (Tiempo por Tiempo), hr.employee.document (checklist de documentos) y hr.employee.job.history (historial de puestos, con cierre automático del registro anterior al crear uno nuevo).',
        'hr.employee.archive.wizard / hr.employee.reactivate.wizard / hr.employee.job.change.wizard: asistentes transitorios (no dejan tabla propia de consulta) que registran baja, reactivación y cambio de puesto respectivamente, y alimentan hr.employee.history.',
      ],
    },
    {
      title: 'Cálculo de vacaciones (LFT)',
      paragraphs: [
        'Los días con derecho se calculan por años completos de antigüedad: 0 días con menos de 1 año, 12/14/16/18/20 del 1º al 5º año, y +2 días por cada 5 años adicionales después del 5º (tabla vigente tras la reforma a la LFT de 2022). Los días tomados y disponibles se recalculan automáticamente cada vez que cambia el estado de una ausencia.',
        'No se puede modificar la Fecha de Ingreso de un empleado si ya tiene días de vacaciones tomados en algún periodo — el sistema lo bloquea para no invalidar periodos ya disfrutados.',
      ],
    },
    {
      title: 'Automatizaciones',
      paragraphs: [
        'Un cron revisa periódicamente los contratos vencidos (fecha fin pasada y estado "Cerrado") y notifica automáticamente, por el chatter, a los empleados del área de "Gestión de Talento".',
      ],
    },
    {
      title: 'Seguridad',
      paragraphs: [
        'Este módulo no define grupos de seguridad propios: usa los grupos estándar de Odoo hr.group_hr_user (Encargado de RRHH — ve y gestiona a todos los empleados) y hr.group_hr_manager (Administrador — además configura). La mayoría de los modelos nuevos (préstamos, actas, periodos de vacaciones, contratos, direcciones, áreas) tienen permisos abiertos a cualquier usuario interno (base.group_user) a nivel de permisos de acceso; en la práctica, qué ve cada quien depende también de los menús visibles para su perfil.',
      ],
    },
    {
      title: 'Integraciones externas',
      paragraphs: [
        'Vigiliner: un empleado marcado como "Es conductor" se sincroniza automáticamente (alta/baja) con Vigiliner, la plataforma de rastreo de flotillas — Vigiliner lo trata como conductor interno.',
        'Sistema legado (CodeIgniter): altas, bajas, reactivaciones y actas administrativas se sincronizan hacia un sistema externo construido en CodeIgniter mediante una API REST propia (URL y token configurables en Ajustes).',
        'Guardar cualquier cambio en la ficha de un empleado exige que la sincronización con el sistema legado (CodeIgniter) responda correctamente — si esa API no está configurada o no responde, Odoo rechaza el guardado. En un ambiente local sin esa integración configurada, esto impide editar empleados existentes (se ve como un error de servidor al presionar Guardar).',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Expediente del empleado (datos MX, org, documentos)', tone: 'done' },
        { label: 'Vacaciones y periodos (cálculo LFT + distribución automática)', tone: 'done' },
        {
          label: 'Actas administrativas',
          text: 'Faltan formatos de impresión para "Consumo" y "Falta de probidad".',
          tone: 'partial',
        },
        {
          label: 'Préstamos y anticipos',
          text: 'El modelo y el cálculo funcionan, pero la pestaña está oculta en la ficha del empleado y no tiene menú propio — no es accesible en la interfaz actual.',
          tone: 'partial',
        },
        {
          label: 'Alta, cambio de puesto, baja y reactivación',
          text: 'Cambio de puesto no tiene permisos de acceso configurados (ningún usuario puede abrirlo); alta y baja dependen de guardar la ficha del empleado, bloqueada por el requisito de sincronización con CodeIgniter.',
          tone: 'partial',
        },
        {
          label:
            'Documentos generados (Carta Patronal, Convenio de Salida, Remisión, Contrato, Addendum)',
          tone: 'done',
        },
        {
          label: 'Dashboard de Empleados',
          text: 'No cargó contenido en este ambiente de prueba al momento de revisarlo — pendiente de confirmar si es un problema de datos o de assets locales.',
          tone: 'partial',
        },
        {
          label: 'Edición de empleados en ambientes sin el sistema legado configurado',
          text: 'Bloqueada por el requisito de sincronización con CodeIgniter (ver Integraciones externas).',
          tone: 'partial',
        },
        { label: 'Resto de módulos del ERP (Asistencia, Nómina...)', tone: 'pending' },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Encargado de RRHH', 'Empleado (autoservicio)', 'Jefe directo / Aprobador'],
    rows: [
      {
        capability: 'Ver/editar el expediente de cualquier empleado',
        values: ['Sí', 'Solo el propio', '—'],
      },
      { capability: 'Dar de alta, cambiar de puesto o dar de baja', values: ['Sí', '—', '—'] },
      { capability: 'Registrar actas administrativas', values: ['Sí', '—', '—'] },
      { capability: 'Gestionar contratos (alta, addendum, cancelación)', values: ['Sí', '—', '—'] },
      {
        capability: 'Registrar préstamos y anticipos',
        values: ['Sí (función oculta en este ambiente)', '—', '—'],
      },
      { capability: 'Gestionar Direcciones, Áreas y Puestos', values: ['Sí', '—', '—'] },
      {
        capability: 'Solicitar mis vacaciones o permisos',
        values: ['Sí (para sí mismo)', 'Sí', '—'],
      },
      { capability: 'Aprobar vacaciones/permisos del equipo', values: ['—', '—', 'Sí'] },
    ],
  },
  userManual: [
    {
      id: 'encargado-rrhh',
      name: 'Encargado de RRHH',
      summary:
        'Administra el expediente completo de cada trabajador: datos personales y fiscales, organización, contratos, actas administrativas, préstamos, vacaciones y el ciclo de alta/cambios/baja. Es el rol de uso diario en el módulo de Empleados.',
      steps: [
        {
          title: 'Listado de empleados',
          description: [
            'Empleados → Empleados muestra a todo el personal activo en vista kanban (foto, puesto, contacto), filtrable por empresa y departamento desde el panel lateral.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/01-listado-empleados.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado kanban de empleados filtrable por departamento',
            },
          ],
        },
        {
          title: 'Ficha del empleado',
          description: [
            'El encabezado agrupa el nombre en tres campos (Nombres, Apellido Paterno, Apellido Materno), la organización (Dirección, Área, Puesto, Jefe Inmediato) y accesos directos: fecha de contratación, Organigrama, WhatsApp, Documentos, Tiempo personal y Horas adicionales. Los botones de la barra superior generan Carta Patronal, Convenio de Salida y Oficio de Remisión, o inician el proceso de baja.',
            'La información se organiza en pestañas: Currículum, Información Laboral, Insignias recibidas, Información Personal, Cursos, Actas Administrativas, Vacaciones, Permisos y Ajustes.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/02-ficha-empleado.jpg',
              width: 1519,
              height: 784,
              alt: 'Ficha de un empleado con sus botones de acceso rápido y pestañas',
            },
          ],
        },
        {
          title: 'Información Laboral',
          description: [
            'Ubicación laboral, fecha de ingreso, patrón y establecimiento (para nómina/IMSS), y los datos bancarios (banco, cuenta, CLABE) que se copiarán automáticamente al crear un nuevo contrato para este empleado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/03-informacion-laboral.jpg',
              width: 1519,
              height: 784,
              alt: 'Pestaña Información Laboral con ubicación, fecha de ingreso y datos bancarios',
            },
          ],
        },
        {
          title: 'Actas Administrativas',
          description: [
            'Desde la pestaña o el botón "Nueva Acta" se documenta una falta citando la fracción correspondiente del Artículo 47 de la LFT — el texto legal se completa solo al elegirla. Según el tipo (Velocidad, Faltas, Estado de ebriedad, Bajo desempeño) se puede descargar un formato de impresión ya definido.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/04-actas-administrativas.jpg',
              width: 1519,
              height: 784,
              alt: 'Pestaña Actas Administrativas con el listado de actas del empleado',
            },
          ],
        },
        {
          title: 'Préstamos y anticipos',
          description: [
            'Desde el botón "Nuevo Préstamo o Anticipo" se registra el monto, plazo, tipo de desembolso y tipo de descuento; el sistema calcula el saldo pendiente y genera un documento con el monto escrito en letra, tomando la cuenta bancaria del contrato vigente.',
          ],
          businessRules: [
            'En este ambiente, la pestaña "Préstamos" de la ficha del empleado está deshabilitada (oculta) y no hay ningún menú que la reemplace, así que Recursos Humanos no puede llegar a esta pantalla navegando por la interfaz normal — hay que pedir a Desarrollo que la habilite antes de usarla en producción.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Vacaciones y periodos',
          description: [
            'Resume años de servicio, días con derecho, tomados y disponibles, con el botón "Solicitar Vacaciones" y el detalle de cada periodo anual (inicio, fin, días derecho/tomados/restantes). Si una solicitud abarca más días de los que quedan en el periodo más reciente, el sistema los reparte automáticamente entre los periodos disponibles, del más antiguo al más nuevo.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/05-vacaciones.jpg',
              width: 1519,
              height: 784,
              alt: 'Pestaña Vacaciones con el resumen y los periodos del empleado',
            },
          ],
        },
        {
          title: 'Organización: Direcciones, Áreas y Puestos',
          description: [
            'Direcciones agrupa a la empresa por Dirección (con su Director) y muestra sus departamentos. Áreas agrupa por Área (con su Coordinador) dentro de cada departamento. Puestos de trabajo lista cada puesto con su departamento, área, número de plazas objetivo, postulaciones recibidas y si está publicado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/06-direcciones.jpg',
              width: 1519,
              height: 784,
              alt: 'Formulario de una Dirección con sus departamentos',
            },
            {
              src: 'products/odoo/manual/encargado-rrhh/07-areas.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado kanban de Áreas con su cantidad de empleados',
            },
            {
              src: 'products/odoo/manual/encargado-rrhh/08-puestos-trabajo.jpg',
              width: 1519,
              height: 784,
              alt: 'Listado de Puestos de trabajo con departamento, área y estado de publicación',
            },
          ],
        },
        {
          title: 'Alta, cambio de puesto y baja',
          description: [
            'Alta: se completa la ficha del empleado y, opcionalmente, se le crea un usuario con el botón correspondiente (invitación por correo si tiene email corporativo, o contraseña temporal de cambio obligatorio si solo se le asignó número de empleado).',
            'Cambio de puesto: un asistente ("Cambiar Puesto", disponible desde el menú de acciones ⚙ de la ficha del empleado) pide el nuevo puesto y la fecha de cambio, y deja registrado el puesto anterior en el historial, con posibilidad de adjuntar evidencia (p. ej. la carta de promoción).',
            'Baja: el botón "Dar de baja" abre un asistente que pide fecha, tipo de baja (renuncia, término de contrato, abandono, despido) y si la recontratación es viable; el empleado se archiva. "Reactivar" hace el proceso inverso.',
          ],
          businessRules: [
            'Guardar cualquier cambio en un empleado (alta, edición o baja) requiere que la sincronización con el sistema legado (CodeIgniter) responda correctamente — esto aplica tanto a la creación como a la actualización de la ficha. Si esa integración no está configurada o no responde, como ocurre en este ambiente de pruebas, el guardado se rechaza con un error de servidor en vez de completarse; por eso este paso no tiene capturas propias por ahora.',
            'El asistente de "Cambiar Puesto" además requiere que su modelo tenga un permiso de acceso (ir.model.access) configurado para el usuario; en un ambiente donde falte esa regla, el sistema responde "Ningún grupo permite esta operación" al intentar abrirlo.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Contratos',
          description: [
            'Empleados → Contratos muestra todos los contratos agrupados por estado: Nuevo, En proceso, Vencido y Cancelado. Cada contrato hereda del empleado su ubicación, dirección, área, departamento y puesto de trabajo, y al crearse se numera automáticamente ("Contrato 1", "Contrato 2"...) según cuántos tenga ya ese empleado.',
            'Al elegir una Duración del Contrato (30/60/90/180 días, 1 año, 2 años o Indefinido) el sistema calcula automáticamente la Fecha Fin; si se edita esa fecha a mano, la duración cambia sola a "Personalizado". Si la fecha fin ya venció al crear el contrato, este nace directamente en estado "Vencido" en vez de "Nuevo".',
            'Los botones "Generar Contrato" y "Addendum" producen los documentos en Word (.docx) a partir de los datos del expediente; "Cancelar Contrato" lo pasa a estado Cancelado.',
          ],
          businessRules: [
            'Los datos bancarios (banco, cuenta, CLABE) se copian automáticamente del contrato anterior más reciente del mismo empleado al crear uno nuevo, para no tener que volver a capturarlos.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/encargado-rrhh/10-contratos-lista.jpg',
              width: 1568,
              height: 764,
              alt: 'Listado de Contratos agrupado por estado: Nuevo, En proceso, Vencido y Cancelado',
            },
            {
              src: 'products/odoo/manual/encargado-rrhh/11-contrato-detalle.jpg',
              width: 1568,
              height: 764,
              alt: 'Formulario de un contrato individual con fechas, duración y botones Generar Contrato y Addendum',
            },
          ],
        },
      ],
    },
    {
      id: 'empleado-autoservicio',
      name: 'Empleado (autoservicio)',
      summary:
        'Cualquier trabajador con usuario en el sistema puede consultar su propio expediente y gestionar su tiempo personal, sin necesitar permisos de RRHH.',
      steps: [
        {
          title: 'Mi tiempo',
          description: [
            'Desde la app "Tiempo personal" → Mi tiempo → Mi tiempo personal ves tus solicitudes y, con "Nueva solicitud", pides vacaciones, un permiso o registras una incapacidad. Tu saldo, tus periodos y tu calendario están en tu ficha, pestaña Vacaciones.',
            'El paso a paso completo está en el manual de Tiempo personal.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/empleado/01-mi-tiempo-personal.webp',
              width: 1394,
              height: 854,
              alt: 'Mi tiempo personal con el botón Nueva solicitud',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Mi ficha',
          description: [
            'Desde el menú del avatar (esquina superior derecha) → "Mi perfil", cada trabajador ve y en parte edita su propia ficha: datos de contacto, currículum, habilidades e idiomas, e información personal — sujeto a los mismos campos que gestiona RRHH.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/empleado-autoservicio/01-mi-ficha.jpg',
              width: 1568,
              height: 764,
              alt: 'Vista "Mi perfil" de un empleado con sus datos de contacto y pestañas de autoservicio',
            },
          ],
        },
      ],
    },
    {
      id: 'jefe-directo',
      name: 'Jefe directo / Aprobador',
      summary:
        'Aprueba o rechaza las solicitudes de vacaciones y permisos de las personas a su cargo, desde el menú "Gestión" de la app Tiempo personal.',
      steps: [
        {
          title: 'Aprobar solicitudes del equipo',
          description: [
            'Tiempo personal → Gestión → Tiempo personal, con el filtro "Esperándome", muestra las solicitudes de su equipo que le toca aprobar. El jefe aprueba el primer paso y después Recursos Humanos el segundo. Al aprobarse unas vacaciones, los días se descuentan de los periodos del empleado, empezando por el más antiguo.',
            'El paso a paso completo está en el manual de Tiempo personal.',
          ],
          screenshots: [
            {
              src: 'products/odoo/tiempo-personal/rh/01-gestion-esperandome.webp',
              width: 1394,
              height: 854,
              alt: 'Lista de solicitudes de tiempo personal con el filtro Esperándome',
              hiDpi: true,
            },
          ],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'registrar-acta',
      title: 'Registrar una Acta Administrativa',
      role: 'Encargado de RRHH',
      summary:
        'Documentar formalmente una falta de un empleado, con respaldo en el Artículo 47 de la LFT.',
      steps: [
        {
          title: 'Abrir el formulario',
          description:
            'En la ficha del empleado, pestaña "Actas Administrativas", presiona "Nueva Acta" (o el botón equivalente en el encabezado de la ficha).',
        },
        {
          title: 'Elegir la fracción y describir los hechos',
          description:
            'Selecciona el Tipo de Acta (Velocidad, Faltas, Estado de ebriedad, Consumo, Falta de probidad o Bajo desempeño) y la Fracción del Artículo 47 que aplica — el texto legal completo se llena solo. Redacta la descripción/hechos y guarda.',
        },
        {
          title: 'Descargar el formato',
          description:
            'Si el tipo tiene formato de impresión definido (Velocidad, Faltas, Estado de ebriedad, Bajo desempeño), usa "Descargar" para obtener el PDF listo para firma.',
        },
      ],
    },
    {
      id: 'solicitar-vacaciones',
      // Not featured: the home already features "Pedir vacaciones" (Tiempo personal), the full guide.
      title: 'Solicitar vacaciones',
      role: 'Empleado (autoservicio)',
      summary: 'Pedir días de descanso con cargo a los periodos de vacaciones acumulados.',
      steps: [
        {
          title: 'Abrir la solicitud',
          description:
            'Desde "Tiempo personal" o desde la pestaña Vacaciones de tu propia ficha, presiona "Solicitar Vacaciones" (o "Nuevo" en Mi tiempo personal).',
        },
        {
          title: 'Elegir fechas y enviar',
          description:
            'Indica el tipo de ausencia (Vacaciones), el rango de fechas y envía la solicitud. Queda "Por Aprobar" hasta que tu jefe directo la valide.',
        },
        {
          title: 'Después de aprobada',
          description:
            'Al aprobarse, el sistema descuenta los días automáticamente del periodo de vacaciones más antiguo que tenga saldo disponible, repartiéndolos entre varios periodos si hace falta.',
        },
      ],
    },
    {
      id: 'dar-de-baja',
      title: 'Dar de baja a un empleado',
      role: 'Encargado de RRHH',
      summary: 'Archivar a un trabajador que deja la empresa, dejando registro del motivo.',
      steps: [
        {
          title: 'Abrir el asistente',
          description:
            'En la ficha del empleado, presiona el botón rojo "Dar de baja" en el encabezado.',
        },
        {
          title: 'Completar los datos de la baja',
          description:
            'Indica la fecha de baja, el Tipo de Baja (renuncia voluntaria, término de contrato, abandono, despido por faltas/bajo desempeño/falta de probidad), si la recontratación es viable o no, y el motivo. Confirma para archivar al empleado.',
        },
      ],
    },
  ],
};
