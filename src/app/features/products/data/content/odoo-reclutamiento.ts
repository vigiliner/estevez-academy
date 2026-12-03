import { Product } from '../../../../shared/models/product.model';

/** Reclutamiento: requisición de personal, pipeline de postulantes y conversión a empleado. */
export const ODOO_RECLUTAMIENTO: Product = {
  slug: 'odoo-reclutamiento',
  familySlug: 'odoo-erp',
  moduleName: 'Reclutamiento',
  moduleSummary:
    'De la requisición de personal a la contratación: vacantes, pipeline de postulantes, pruebas y checklist de documentos.',
  moduleIcon: 'user-plus',
  moduleStage: 'Contratación',
  name: 'Odoo ERP · Reclutamiento',
  shortDescription:
    'Documentación funcional y técnica del módulo de Reclutamiento en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.png',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es este módulo?',
      summary:
        'Es donde la empresa organiza todo para contratar a alguien: desde que un área lo pide hasta que la persona firma su contrato.',
      callouts: [
        {
          kind: 'example',
          text: 'Logística necesita un chofer. El jefe del área levanta una requisición, su director la aprueba, Recursos Humanos publica la vacante y cada postulante avanza por entrevistas, prueba de manejo y examen médico hasta quedar contratado.',
        },
      ],
      paragraphs: [
        'Es el módulo de Reclutamiento de Odoo 18, ampliado con desarrollos propios de Estevez.Jor (paquete "Reclutamiento Estevez") para cubrir todo el proceso de contratación: desde que un área solicita cubrir una plaza (Requisición de Personal) hasta que el candidato firma contrato, pasando por entrevistas, pruebas psicométricas, prueba de manejo (para puestos operativos) y examen médico.',
        'Es parte de la documentación del ERP Odoo de Estevez.Jor en Estevez Academy — cada módulo (Reclutamiento, Empleados, y los que sigan como Asistencia o Nómina) tiene su propia tarjeta y manual independientes.',
      ],
    },
    {
      title: 'Roles de usuario',
      items: [
        'Solicitante: cualquier empleado con acceso al sistema puede levantar una Requisición de Personal para pedir cubrir una plaza (nueva, por reposición o por reemplazo de alguien específico).',
        'Aprobador (Director / Jefe inmediato del director): revisa y aprueba o rechaza las requisiciones en dos etapas antes de que se pueda abrir la vacante. Nadie puede aprobar su propia requisición.',
        'Reclutador: da seguimiento a las vacantes y postulantes — publica la vacante, agenda entrevistas, mueve a los candidatos por las etapas del proceso, gestiona su checklist de documentos y consulta el dashboard/reportes.',
        'Instructor de manejo: solo ve a los postulantes que están exactamente en la etapa "Prueba de Manejo" y captura ahí la evaluación práctica y teórica de manejo.',
        'Doctor: solo ve a los postulantes que están en la etapa "Examen Médico" y completa ahí la historia clínica del candidato.',
      ],
    },
    {
      title: 'Flujo general del proceso',
      summary:
        'Primero se pide y se aprueba la plaza; solo después se publica la vacante y llegan candidatos.',
      callouts: [
        {
          kind: 'tip',
          text: 'Si una vacante no aparece para publicar, revisa que su requisición ya tenga las dos aprobaciones.',
        },
      ],
      paragraphs: [
        'El proceso arranca con una Requisición de Personal (petición formal de cubrir una plaza), no directamente con la vacante. Una vez aprobada la requisición en sus dos niveles de visto bueno, se puede abrir/publicar la vacante asociada al Puesto de trabajo; recién ahí empiezan a llegar o registrarse postulaciones.',
        'Cada postulación (Postulante) avanza por un pipeline de etapas configurables. Las etapas estándar del paquete de Estevez son, en orden: Nuevo → Primer Contacto → Primera Entrevista → Pruebas Psicométricas → Prueba de Manejo (solo puestos operativos/de manejo) → Examen Médico → Contratado, con la posibilidad de Rechazar al candidato en cualquier punto.',
      ],
    },
    {
      title: 'Documentos requeridos del postulante',
      paragraphs: [
        'Cada postulante tiene un checklist de documentos que se gestiona desde el botón "Documentos" en su ficha. El sistema marca en verde los que ya están adjuntos y en gris los pendientes, comparando el nombre del documento contra los archivos adjuntos reales.',
      ],
      items: [
        'Identificación y datos personales: INE (frente/reverso), CURP, Acta de Nacimiento, Comprobante de domicilio.',
        'Trayectoria y referencias: Currículum, Comprobante de estudios, Cartas de recomendación laboral y personal, Referencias personales/laborales.',
        'Seguridad social y fiscal: Comprobante de Número de Seguridad Social, Constancia de semanas cotizadas IMSS, Constancia de situación fiscal (SAT), Carta de retención Infonavit, Carta de retención FONACOT, Cuenta bancaria.',
        'Evaluaciones del proceso: Prueba Psicométrica, Evidencia de prueba de manejo, Historia Clínica, Licencia de conducir.',
        'Trámite administrativo: Solicitud de empleo, Cuestionario de salud, Anexo G — Aviso de Privacidad de Candidatos, Acuse de Kit de contratación.',
      ],
    },
    {
      title: 'Evaluaciones especiales',
      items: [
        'Prueba de manejo: aplica a puestos operativos con manejo de vehículo. Se evalúan 20 factores en tres bloques — Conocimiento e inspección del vehículo (10% del total), Destreza y habilidades de manejo (70%) y Comportamiento ante el tránsito (20%) — más un examen teórico enviado como encuesta al correo del candidato (10% adicional del puntaje final). Se aprueba con 70 puntos o más sobre 100; el formulario solo es editable mientras el candidato está exactamente en la etapa "Prueba de Manejo".',
        'Examen médico: mientras el postulante está en la etapa "Examen Médico", su ficha habilita un formulario extenso de historia clínica (antecedentes familiares y personales, tipo de vivienda, hábitos, etc.) que completa el Doctor asignado.',
      ],
    },
    {
      title: 'Dashboard e indicadores',
      paragraphs: [
        'El Dashboard de Reclutamiento resume, para un rango de fechas configurable, el desempeño del proceso completo: postulaciones totales, en progreso, preseleccionados, rechazados, contratados y vacantes abiertas, además de requisiciones pendientes de aprobar.',
      ],
      items: [
        'Eficiencia de contratación por reclutador: candidatos que superan la Primera Entrevista y llegan a contratación, por cada reclutador.',
        'Fuentes de reclutamiento: de dónde vienen los candidatos contratados y qué tan efectiva es cada fuente.',
        'Declinaciones y rechazos: en qué etapas se concentran las bajas del proceso, tanto por decisión del candidato como de la empresa.',
        'Embudo de reclutamiento por vacante: cuántos postulantes hay en cada etapa, filtrable por puesto de trabajo.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Odoo 18.0 Community, desplegado con Docker Compose (Odoo + PostgreSQL 15 + pgAdmin). El módulo core `hr_recruitment` se extiende con el addon propio `hr_recruitment_estevez` (carpeta `custom_addons/`), sin modificar el core.',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.job: puesto/vacante publicable. Puede vincularse a una hr.requisition que fue la que originó su apertura.',
        'hr.candidate / hr.applicant: Odoo 18 separa a la persona candidata (hr.candidate, sus datos de contacto y CV) de cada postulación puntual a una vacante (hr.applicant). Los desarrollos de Estevez extienden principalmente hr.applicant.',
        'hr.requisition (custom): la solicitud formal de cubrir una plaza. Guarda quién la pidió, a qué dirección/departamento/área pertenece el puesto, tipo de requisición (nueva creación, reposición, nueva vacante), motivo de vacante, rango de edad/experiencia/escolaridad deseados, y el equipo a asignar (cómputo, celular, uniformes, EPP, software).',
        'hr.requisition.uniform / hr.requisition.epp / hr.requisition.software / hr.requisition.tag (custom): catálogos many2many usados como checklist de equipo dentro de la requisición.',
        'hr.applicant.document (custom): una fila por documento requerido y por postulante; su campo `attached` se calcula comparando (por nombre normalizado) contra los ir.attachment reales del postulante.',
        'hr.applicant.stage.history (custom): bitácora de los cambios de etapa de cada postulante, para poder medir tiempos por etapa en el dashboard.',
        'hr.recruitment.stage: etapas del pipeline, identificadas por nombre (ej. "prueba de manejo", "primer contacto") — varias automatizaciones e reglas de seguridad las buscan por nombre (`ilike`), no por un campo técnico fijo, así que renombrar una etapa clave puede romper esas automatizaciones.',
      ],
    },
    {
      title: 'Flujo y estados de hr.requisition',
      paragraphs: [
        'Estados: Por Aprobar → En Curso (primera aprobación) → Aprobado (segunda aprobación) — o Rechazado en cualquiera de los dos pasos, con posibilidad de "Restablecer" una requisición aprobada o rechazada de vuelta a Por Aprobar. Al aprobar/rechazar/crear se publican notas en el chatter dirigidas al director de la dirección correspondiente y a su jefe inmediato.',
        'El asistente de captura tiene 3 pasos controlados por el campo `wizard_step` (especificaciones → datos del puesto → equipo), con validación server-side antes de avanzar de paso (p. ej. no se puede pasar del paso 1 sin elegir el "Tipo de Requisición").',
      ],
      screenshots: [
        {
          src: 'products/odoo/manual/solicitante/01-requisicion-paso1-especificaciones.jpg',
          width: 1568,
          height: 764,
          alt: 'Paso 1 del asistente de Requisición de Personal: datos del solicitante y tipo de requisición',
          markers: [
            { x: 24.2, y: 45, label: 'Datos del solicitante: se llenan solos' },
            { x: 23.5, y: 62.6, label: 'Elige el Tipo de Requisición' },
            { x: 76, y: 72.9, label: 'Siguiente: pasa a la descripción del puesto' },
          ],
        },
      ],
    },
    {
      title: 'Automatizaciones (cron jobs)',
      paragraphs: [
        'Cuatro tareas programadas revisan, cada 24 h (48 h para prueba de manejo), si hay postulantes estancados en una etapa clave sin actividad futura agendada: Primer Contacto, Primera Entrevista, Pruebas Psicométricas y Prueba de Manejo. Al postulante estancado se le marca `kanban_state = blocked` (la banderita roja del kanban de Odoo) y se publica un comentario automático en su chatter avisando al reclutador. Si el postulante ya tiene una actividad futura programada, no se marca.',
        'Esta detección depende de que la etapa se llame exactamente (o contenga) el texto esperado — p. ej. "prueba de manejo" — así que renombrar etapas del pipeline sin avisar a sistemas puede desactivar silenciosamente esta alerta.',
      ],
    },
    {
      title: 'Seguridad y roles técnicos',
      items: [
        'hr.requisition no tiene un grupo de seguridad propio: cualquier usuario interno (base.group_user) puede crear y en teoría aprobar/rechazar cualquier requisición — el único control es de visibilidad de botones, no de permisos: los botones Aprobar/Confirmar/Rechazar se ocultan únicamente cuando el usuario conectado es el mismo que la solicitó (requestor_id == uid).',
        'group_hr_recruitment_own_manager ("Encargado: gestionar candidatos propios y sin reclutador asignado"): limita, vía reglas de registro, la vista de hr.applicant/hr.candidate a los propios más los que no tienen reclutador asignado.',
        "group_hr_recruitment_driving_test / group_driving_test_supervisor: acceso de solo lectura a hr.job y hr.recruitment.stage, y lectura/escritura a hr.applicant, restringido por regla de registro a `stage_id.name = 'Prueba de Manejo'`.",
        'group_hr_recruitment_medical_exam ("Doctor"): acceso de solo lectura a hr.applicant, restringido por regla de registro a `stage_id.name = \'Examen Médico\'`.',
      ],
    },
    {
      title: 'Reportes',
      items: [
        'Informe de Examen Médico (hr_applicant_doctor_report): PDF de la historia clínica capturada para el postulante.',
        'Informe de Prueba de Manejo (hr_applicant_driving_test_report): PDF con la calificación por bloques y el resultado final (aprobado/reprobado) de la evaluación de manejo.',
        'Análisis de reclutamiento, Informe General e Informe General de Vacantes Ofertadas: reportes estándar de Odoo (pivote/gráfico) sobre postulaciones.',
      ],
      screenshots: [
        {
          src: 'products/odoo/manual/reclutador/05-analisis-reclutamiento.jpg',
          width: 1568,
          height: 764,
          alt: 'Reporte de Análisis de reclutamiento agrupado por puesto de trabajo y mes de creación',
        },
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Pipeline de postulantes (Odoo estándar)', tone: 'done' },
        {
          label: 'Requisición de Personal',
          text: 'Alta, flujo de doble aprobación y publicación de vacante.',
          tone: 'done',
        },
        { label: 'Checklist de documentos del postulante', tone: 'done' },
        { label: 'Dashboard de Reclutamiento', tone: 'done' },
        {
          label: 'Prueba de manejo',
          text: 'Modelo, cálculo de calificación y reporte ya funcionan; falta cargar en este ambiente las etapas custom (Primer Contacto, Prueba de Manejo, etc.) para verlo con datos reales.',
          tone: 'partial',
        },
        {
          label: 'Examen médico (historia clínica)',
          text: 'Mismo pendiente que Prueba de manejo respecto a etapas custom.',
          tone: 'partial',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Solicitante', 'Aprobador', 'Reclutador', 'Instructor de manejo', 'Doctor'],
    rows: [
      { capability: 'Levantar una requisición', values: ['Sí', '—', 'Sí', '—', '—'] },
      {
        capability: 'Aprobar / rechazar requisición',
        values: ['No (la propia)', 'Sí', 'Si no la solicitó', '—', '—'],
      },
      {
        capability: 'Publicar / cerrar una vacante',
        values: ['—', '—', 'Sí (requisición aprobada)', '—', '—'],
      },
      {
        capability: 'Ver postulantes',
        values: ['—', '—', 'Todos', 'Solo en Prueba de Manejo', 'Solo en Examen Médico'],
      },
      { capability: 'Mover de etapa / rechazar postulante', values: ['—', '—', 'Sí', '—', '—'] },
      { capability: 'Gestionar checklist de documentos', values: ['—', '—', 'Sí', '—', '—'] },
      { capability: 'Capturar prueba de manejo', values: ['—', '—', '—', 'Sí', '—'] },
      { capability: 'Capturar historia clínica', values: ['—', '—', '—', '—', 'Sí'] },
      { capability: 'Dashboard y reportes', values: ['—', '—', 'Sí', '—', '—'] },
    ],
  },
  userManual: [
    {
      id: 'solicitante',
      name: 'Solicitante',
      summary:
        'Cualquier empleado con acceso al ERP puede levantar una Requisición de Personal para pedir que se cubra una plaza. No hace falta un rol especial: el control real está en la aprobación, no en quién puede pedir.',
      steps: [
        {
          title: 'Crear una requisición',
          summary: 'Llenas un formulario de 3 pasos para pedir que contraten a alguien en tu área.',
          fields: [
            {
              name: 'Tipo de Requisición',
              what: 'Elige si es un puesto nuevo, la reposición de alguien que se fue o una vacante que ya existía.',
              required: true,
            },
            {
              name: 'Solicitante',
              what: 'Se llena solo con tu usuario; no tienes que escribir nada.',
            },
            {
              name: 'Departamento y puesto',
              what: 'También se llenan solos con tus datos de empleado. Revísalos antes de seguir.',
            },
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'Ten a la mano el nombre del puesto y cuántas personas necesitas: el paso 2 te lo va a pedir.',
            },
          ],
          description: [
            'Desde Reclutamiento → Requisición de Personal → Nuevo se abre un asistente de 3 pasos. El paso 1 (Especificaciones) pide el tipo de requisición: Puesto de nueva creación, Reposición de personal o Nueva vacante; los datos del solicitante (nombre, empresa, departamento, puesto) se completan solos con la sesión activa.',
          ],
          businessRules: [
            'No se puede avanzar de este paso sin elegir un "Tipo de Requisición" — el sistema lo bloquea con un mensaje de validación.',
            'Si el tipo es "Reposición de personal" hay que indicar a qué empleado se reemplaza; si el motivo de vacante es "Otro", hay que describirlo — ambos son obligatorios solo en esos casos.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/solicitante/01-requisicion-paso1-especificaciones.jpg',
              width: 1568,
              height: 764,
              alt: 'Paso 1 del asistente de Requisición de Personal, con el desplegable de Tipo de Requisición',
              markers: [
                { x: 24.2, y: 45, label: 'Datos del solicitante: se llenan solos' },
                { x: 23.5, y: 62.6, label: 'Elige el Tipo de Requisición' },
                { x: 76, y: 72.9, label: 'Siguiente: pasa a la descripción del puesto' },
              ],
            },
          ],
        },
        {
          title: 'Describir el puesto requerido',
          description: [
            'El paso 2 pide el detalle del puesto a cubrir: dirección/departamento/área (en cascada, cada uno filtra al siguiente), puesto solicitado, número de vacantes, horario, género y rango de edad deseados, años de experiencia, funciones generales, escolaridad y el software que usará quien ocupe el puesto.',
          ],
          businessRules: [
            'El campo "Puesto Solicitado" solo muestra opciones una vez elegido el Departamento del Puesto — si aparece vacío, revisa que el departamento ya esté seleccionado.',
            'El rango de edad se valida al guardar: el mínimo no puede ser menor a 18, el máximo no puede superar 60, y el máximo debe ser mayor al mínimo.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/solicitante/02-requisicion-paso2-descripcion.jpg',
              width: 1568,
              height: 764,
              alt: 'Paso 2 del asistente: detalles del puesto e información general de la vacante',
              markers: [
                { x: 24.6, y: 41.8, label: 'Dirección, departamento y área, en cascada' },
                { x: 24.6, y: 59.4, label: 'Puesto solicitado (tras elegir departamento)' },
                { x: 54.2, y: 58.9, label: 'Rango de edad: de 18 a 60 años' },
                { x: 75.3, y: 96.3, label: 'Siguiente: equipo requerido' },
              ],
            },
          ],
        },
        {
          title: 'Equipo requerido y envío',
          description: [
            'El paso 3 pregunta si el puesto requiere equipo de cómputo o celular, y permite elegir uniformes, equipo de protección personal (EPP) y etiquetas de la requisición. Al terminar, la requisición queda en estado "Por Aprobar" y notifica automáticamente al director de la dirección correspondiente.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/solicitante/04-equipo-requerido.jpg',
              width: 1519,
              height: 784,
              alt: 'Paso 3 del asistente: equipo de cómputo, equipo celular, uniformes y EPP requeridos',
            },
          ],
        },
        {
          title: 'Dar seguimiento a mis requisiciones',
          description: [
            'El listado de Requisiciones muestra el estado de la vacante (Por Abrir / Abierta / Cerrada) y el estado de la requisición (Por Aprobar / En Curso / Rechazado / Aprobado) de un vistazo, por columnas.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/solicitante/03-requisiciones-lista.jpg',
              width: 1568,
              height: 764,
              alt: 'Listado de Requisiciones con el estado de vacante y de aprobación',
            },
          ],
        },
      ],
    },
    {
      id: 'aprobador',
      name: 'Aprobador (Director / Jefe inmediato)',
      summary:
        'Da el visto bueno a las requisiciones de su dirección en dos pasos antes de que se pueda abrir la vacante. El sistema le avisa por notificación interna cuando le toca actuar; nunca puede aprobar o rechazar una requisición que él mismo levantó.',
      steps: [
        {
          title: 'Primera aprobación',
          description: [
            'Al crearse una requisición, el director de esa dirección recibe una notificación. Desde el formulario o el listado, presiona "Aprobar": la requisición pasa a estado "En Curso" y se notifica automáticamente al jefe inmediato del director para la segunda aprobación.',
          ],
          businessRules: [
            'Los botones "Aprobar" y "Rechazar" solo se muestran si quien tiene la sesión abierta no es el solicitante de esa requisición — nadie puede aprobar su propia requisición.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/aprobador/01-primera-aprobacion.jpg',
              width: 1519,
              height: 784,
              alt: 'Requisición en estado Por Aprobar con los botones Aprobar y Rechazar visibles',
            },
          ],
        },
        {
          title: 'Confirmación final',
          description: [
            'Con la requisición "En Curso", el segundo aprobador presiona "Confirmar Aprobación": pasa a "Aprobado" y se notifica tanto al director como al solicitante original. Recién en este punto el Reclutador puede publicar la vacante.',
          ],
          businessRules: [
            'Rechazar es posible en cualquiera de los dos pasos con el botón "Rechazar"; se notifica al solicitante (y al director, si el rechazo ocurrió en el segundo paso).',
            'Una requisición Aprobada o Rechazada se puede regresar a "Por Aprobar" con "Restablecer" para volver a tramitarla desde cero.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/aprobador/02-confirmacion-final.jpg',
              width: 1519,
              height: 784,
              alt: 'Requisición en estado En Curso con el botón Confirmar Aprobación visible',
            },
          ],
        },
      ],
    },
    {
      id: 'reclutador',
      name: 'Reclutador',
      summary:
        'Da seguimiento operativo día a día al proceso: publica vacantes ya aprobadas, gestiona el pipeline de postulantes, su checklist de documentos, y consulta el dashboard y los reportes del área.',
      steps: [
        {
          title: 'Puestos de trabajo',
          description: [
            'Reclutamiento → Postulaciones → Por puestos de trabajo muestra cada vacante con su estado de publicación, postulaciones recibidas, plazas por cubrir y actividades atrasadas.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/reclutador/01-puestos-de-trabajo.jpg',
              width: 1568,
              height: 764,
              alt: 'Listado de puestos de trabajo con estado de publicación y postulaciones recibidas',
            },
          ],
        },
        {
          title: 'Pipeline de postulaciones',
          description: [
            'Todas las postulaciones se ven en un tablero kanban agrupado por etapa. Cada tarjeta muestra el candidato, el puesto al que aplica, su calificación (estrellas), etiquetas y el reclutador asignado; se arrastra de una columna a otra para avanzarlo de etapa.',
          ],
          businessRules: [
            'Un postulante que lleva demasiado tiempo sin actividad en Primer Contacto, Primera Entrevista, Pruebas Psicométricas o Prueba de Manejo se marca automáticamente con la bandera roja de "bloqueado" y recibe un comentario de recordatorio en su chatter — es la señal de que hay que revisar su caso.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/reclutador/02-postulaciones-kanban.jpg',
              width: 1568,
              height: 764,
              alt: 'Tablero kanban de postulaciones agrupado por etapa del proceso',
            },
          ],
        },
        {
          title: 'Ficha de un postulante y sus documentos',
          description: [
            'Al abrir un postulante se ve su información de contacto, el puesto, el reclutador y las etiquetas, con pestañas de Nota, Detalles (paquete salarial, fuente de reclutamiento) y Habilidades. Los botones superiores dan acceso directo a Reuniones, WhatsApp (si el candidato tiene teléfono) y al checklist de Documentos.',
          ],
          businessRules: [
            'El checklist de Documentos compara por nombre el documento contra los archivos adjuntos reales del postulante — subir un archivo con un nombre distinto al esperado no lo marcará como entregado.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/reclutador/03-postulante-detalle.jpg',
              width: 1568,
              height: 764,
              alt: 'Ficha de un postulante con los botones de Reuniones, WhatsApp y Documentos',
            },
          ],
        },
        {
          title: 'Dashboard de Reclutamiento',
          description: [
            'Panel ejecutivo con KPIs del rango de fechas seleccionado (postulaciones, en progreso, preseleccionados, rechazados, contratados, vacantes abiertas y requisiciones por aprobar), la eficiencia de contratación por reclutador, la efectividad por fuente de reclutamiento y el análisis de declinaciones/rechazos por etapa.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/reclutador/04-dashboard-reclutamiento.jpg',
              width: 1568,
              height: 764,
              alt: 'Dashboard de Reclutamiento con KPIs ejecutivos y gráfica de eficiencia por reclutador',
            },
          ],
        },
        {
          title: 'Reportes',
          description: [
            'Reportes → Análisis de reclutamiento abre un pivote/gráfico estándar de Odoo sobre las postulaciones (agrupable por puesto, etapa, mes, reclutador, etc.), además de los informes generales de vacantes ofertadas.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/reclutador/05-analisis-reclutamiento.jpg',
              width: 1568,
              height: 764,
              alt: 'Reporte de Análisis de reclutamiento por puesto y mes de creación',
            },
          ],
        },
      ],
    },
    {
      id: 'instructor-manejo',
      name: 'Instructor de manejo',
      summary:
        'Solo ve, en un menú dedicado, a los postulantes que están exactamente en la etapa "Prueba de Manejo". Ahí captura la evaluación práctica y envía el examen teórico.',
      steps: [
        {
          title: 'Evaluar la prueba práctica',
          description: [
            'El formulario de prueba de manejo pide tipo y número de licencia, número de unidad, y calificar del 1 al 5 veinte factores agrupados en tres bloques: Conocimiento e inspección del vehículo, Destreza y habilidades de manejo, y Comportamiento ante el tránsito. El sistema calcula el promedio de cada bloque y el resultado práctico ponderado automáticamente.',
          ],
          businessRules: [
            'El formulario solo es editable mientras el candidato está exactamente en la etapa "Prueba de Manejo" — si ya avanzó o fue regresado de etapa, se bloquea la edición.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/instructor-manejo/01-evaluar-prueba-practica.jpg',
              width: 1519,
              height: 784,
              alt: 'Formulario de Prueba de Manejo con el bloque Conocimiento, Inspección y Adaptación del Vehículo y su promedio',
            },
          ],
        },
        {
          title: 'Enviar el examen teórico',
          description: [
            'El botón "Enviar entrevista teórica" dispara por correo una encuesta ("Evaluación Teórica Prueba de Manejo") al candidato; su resultado se combina automáticamente con la parte práctica (10% teórico + 90% práctico) para dar la Calificación Final. Con 70 puntos o más el resultado es "Aprobado".',
          ],
          businessRules: [
            'El candidato necesita un correo electrónico registrado para poder enviarle el examen teórico.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/instructor-manejo/02-enviar-examen-teorico.jpg',
              width: 1519,
              height: 784,
              alt: 'Pestaña Prueba de Manejo con el botón Enviar Entrevista Teórica',
            },
          ],
        },
      ],
    },
    {
      id: 'doctor',
      name: 'Doctor',
      summary:
        'Solo ve a los postulantes que están en la etapa "Examen Médico" y completa ahí su historia clínica como parte del expediente de contratación.',
      steps: [
        {
          title: 'Capturar la historia clínica',
          description: [
            'Mientras el postulante está en "Examen Médico", su ficha habilita un formulario extenso: ficha de identificación, antecedentes heredofamiliares, antecedentes personales no patológicos (vivienda, hábitos, mascotas) y demás secciones clínicas, que alimentan el reporte de Examen Médico en PDF.',
          ],
          screenshots: [
            {
              src: 'products/odoo/manual/doctor/01-historia-clinica.jpg',
              width: 1519,
              height: 784,
              alt: 'Pestaña Historia Clínica General con el resultado del examen médico y la ficha de identificación',
            },
          ],
        },
      ],
    },
  ],
  manualGuides: [
    {
      id: 'crear-requisicion',
      featuredLabel: 'Registrar una requisición',
      title: 'Registrar una requisición de personal',
      role: 'Solicitante (cualquier empleado)',
      summary: 'Pedir formalmente que se cubra una plaza, nueva o por reposición.',
      steps: [
        {
          title: 'Paso 1 — Especificaciones',
          description:
            'En Requisición de Personal, presiona "Nuevo" y elige el Tipo de Requisición (Puesto de nueva creación, Reposición de personal o Nueva vacante). Es el único campo obligatorio para poder avanzar.',
          screenshot: {
            src: 'products/odoo/manual/solicitante/01-requisicion-paso1-especificaciones.jpg',
            width: 1568,
            height: 764,
            alt: 'Paso 1 del asistente de nueva requisición: Tipo de Requisición',
            markers: [
              { x: 24.2, y: 45, label: 'Datos del solicitante: se llenan solos' },
              { x: 23.5, y: 62.6, label: 'Elige el Tipo de Requisición' },
              { x: 76, y: 72.9, label: 'Siguiente: pasa a la descripción del puesto' },
            ],
          },
        },
        {
          title: 'Paso 2 — Datos del puesto',
          description:
            'Completa dirección, departamento y área del puesto (en cascada), el puesto solicitado, número de vacantes, horario, perfil deseado (género, edad, experiencia, escolaridad) y las funciones generales.',
          screenshot: {
            src: 'products/odoo/manual/solicitante/02-requisicion-paso2-descripcion.jpg',
            width: 1568,
            height: 764,
            alt: 'Paso 2 del asistente de nueva requisición: datos del puesto requerido',
            markers: [
              { x: 24.6, y: 41.8, label: 'Dirección, departamento y área, en cascada' },
              { x: 24.6, y: 59.4, label: 'Puesto solicitado (tras elegir departamento)' },
              { x: 54.2, y: 58.9, label: 'Rango de edad: de 18 a 60 años' },
              { x: 75.3, y: 96.3, label: 'Siguiente: equipo requerido' },
            ],
          },
        },
        {
          title: 'Paso 3 — Equipo y envío',
          description:
            'Indica si necesita equipo de cómputo o celular, y selecciona uniformes/EPP si aplica. Al guardar, la requisición queda "Por Aprobar" y se notifica automáticamente al director correspondiente — no hace falta avisarle por fuera del sistema.',
        },
      ],
    },
    {
      id: 'publicar-vacante',
      title: 'Publicar una vacante ya aprobada',
      role: 'Reclutador',
      summary: 'Abrir al público una vacante cuya requisición ya tiene las dos aprobaciones.',
      steps: [
        {
          title: 'Verificar la aprobación',
          description:
            'Confirma en el listado de Requisiciones que el "Estado Requisición" sea Aprobado — no es posible publicar una vacante mientras esté Por Aprobar, En Curso o Rechazada.',
        },
        {
          title: 'Publicar',
          description:
            'Desde la requisición aprobada (o desde el puesto de trabajo vinculado), usa la acción de publicar vacante. Queda registrada la fecha de publicación y el puesto pasa a estado "Published" en el listado de Puestos de trabajo.',
        },
      ],
    },
  ],
};
