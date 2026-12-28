import { ManualScreenshot, Product } from '../../../../shared/models/product.model';

/**
 * Reclutamiento, tal como funciona hoy en producción (Odoo 18 + hr_recruitment_estevez).
 * Fuentes: menús, etapas, grupos y tareas automáticas de producción leídos en modo solo lectura,
 * las pantallas reales (capturas con datos ficticios; la historia clínica y la prueba de manejo
 * se capturan vacías) y el código y la especificación del módulo. Las dudas abiertas para RH
 * están en docs/revision-final-rh.md.
 */

const RC = 'products/odoo/reclutamiento';

const SHOT = {
  tablero: {
    src: `${RC}/reclutador/01-tablero.webp`,
    width: 1394,
    height: 2354,
    alt: 'Tablero de Reclutamiento: tarjetas del periodo, alertas, desempeño, embudo, mes a mes, fuentes y equipo',
    hiDpi: true,
    markers: [
      { x: 73.1, y: 2, w: 51.8, h: 2.4, label: 'Periodo, Reclutador y Dirección' },
      { x: 50, y: 8.3, w: 97.8, h: 6.8, label: 'Postulaciones, en proceso, contratados…' },
      { x: 17, y: 15.3, w: 31.8, h: 2.8, label: 'Requiere atención' },
      { x: 50, y: 22.3, w: 97.8, h: 6.6, label: 'Días para contratar, conversión y retención' },
      { x: 50, y: 40.1, w: 97.8, h: 27.6, label: 'Embudo por etapa' },
      { x: 50, y: 89.6, w: 97.8, h: 10.4, label: 'Equipo de reclutamiento' },
    ],
  },
  requisicion: {
    src: `${RC}/solicitante/01-requisicion-asistente.webp`,
    width: 1394,
    height: 1154,
    alt: 'Requisición en Borrador, paso 2 de 3 (Puesto y perfil) del asistente, con los datos del solicitante',
    hiDpi: true,
    markers: [
      { x: 50, y: 23, w: 94.2, h: 5.4, label: 'Los 3 pasos del asistente' },
      { x: 81.1, y: 7.3, w: 35.6, h: 3, label: 'Estado de la requisición' },
      { x: 71.6, y: 54.3, w: 14.4, h: 3.1, label: 'Rango de edad (18 a 60)' },
      { x: 94.2, y: 87.7, w: 6, h: 3, label: 'Siguiente' },
      { x: 9.1, y: 17.9, w: 12.4, h: 2.2, label: 'Formato DA-F0-TH-006' },
    ],
  },
  postulante: {
    src: `${RC}/reclutador/04-postulante.webp`,
    width: 1394,
    height: 854,
    alt: 'Ficha de un postulante en Recolección de Documentos, con la barra de etapas y los botones Documentos y Rechazar',
    hiDpi: true,
    markers: [
      { x: 56.8, y: 9.8, w: 82, h: 4.4, label: 'Etapa actual y tiempo en ella' },
      { x: 63.6, y: 2.9, w: 9.4, h: 4.2, label: 'Documentos' },
      { x: 4, y: 9.8, w: 6, h: 4.4, label: 'Rechazar' },
      { x: 25, y: 38.2, w: 47.6, h: 20.4, label: 'Contacto, fuente y proyecto' },
      { x: 72.7, y: 35.5, w: 47.6, h: 15, label: 'Puesto, reclutador y entrevistadores' },
      {
        x: 17.1,
        y: 60.5,
        w: 28.6,
        h: 4.8,
        label: 'Pestañas (Prueba de Manejo aparece en su etapa)',
      },
    ],
  },
} satisfies Record<string, ManualScreenshot>;

export const ODOO_RECLUTAMIENTO: Product = {
  slug: 'odoo-reclutamiento',
  familySlug: 'odoo-erp',
  moduleName: 'Reclutamiento',
  moduleSummary:
    'De la requisición de personal a la contratación: aprobaciones, vacantes, etapas del postulante, prueba de manejo, examen médico, documentos y alta como empleado.',
  moduleIcon: 'user-plus',
  moduleStage: 'Contratación',
  name: 'Odoo ERP · Reclutamiento',
  shortDescription:
    'Cómo pedir, aprobar y cubrir una vacante, y llevar a cada postulante hasta su contratación en el ERP Odoo de Estevez.Jor.',
  status: 'disponible',
  statusLabel: 'Manual disponible',
  logoUrl: 'products/odoo-erp.webp',
  logoWidth: 648,
  logoHeight: 228,
  functionalDoc: [
    {
      title: '¿Qué es Reclutamiento?',
      summary:
        'Es donde se pide una plaza, se aprueba, se publica la vacante y se lleva a cada candidato por sus etapas hasta contratarlo.',
      paragraphs: [
        'Todo empieza con una **Requisición de Personal**: un área pide formalmente cubrir un puesto. La aprueba primero su Dirección y después el jefe del Director; ya aprobada, Talento Humano publica la vacante.',
        'Cada persona que se postula es un **postulante** que avanza por **etapas**: primer contacto, pruebas psicométricas, entrevistas, prueba de manejo (puestos operativos), examen médico y recolección de documentos, hasta quedar **Contratado**. Al contratarlo, se convierte en **empleado** con sus documentos.',
      ],
      items: [
        'Reclutamiento → **Dashboard**: el Tablero de Reclutamiento.',
        'Reclutamiento → **Requisición de Personal**: las requisiciones y su aprobación.',
        'Reclutamiento → **Postulaciones**: por puesto de trabajo, todas las postulaciones y los candidatos.',
        'Reclutamiento → **Reportes**: Análisis de reclutamiento, Informe General e Informe General Vacantes Ofertadas.',
        'Reclutamiento → **Configuración**: etapas, motivos de rechazo, etiquetas, puestos y fuentes.',
      ],
      callouts: [
        {
          kind: 'example',
          text: 'Construcción necesita dos choferes. Su coordinador levanta una requisición, el Director de Construcción la aprueba y después la aprueba su jefe. Talento Humano publica la vacante. Carlos Ramírez se postula, pasa las pruebas, la prueba de manejo y el examen médico, entrega sus documentos y queda Contratado; RH lo convierte en empleado y sus documentos pasan solos a su ficha.',
        },
      ],
    },
    {
      title: 'Quién hace qué',
      summary: 'Cada quien ve y hace solo lo que le toca en el proceso.',
      tables: [
        {
          title: 'Roles de Reclutamiento',
          columns: ['Rol', 'Quién es en Odoo', 'Qué puede hacer'],
          rows: [
            {
              cells: [
                'Solicitante',
                'Quien pide la plaza y tiene acceso a Reclutamiento',
                'Crear su requisición en tres pasos y enviarla a aprobación; corregirla si se la rechazan.',
              ],
            },
            {
              cells: [
                'Aprobador',
                'El Director de la Dirección del puesto (1ª aprobación) y su jefe inmediato (aprobación final)',
                'Aprobar o rechazar con motivo. Le llega una actividad y un mensaje cuando le toca.',
              ],
            },
            {
              cells: [
                'Reclutador (Talento Humano)',
                'Grupos «Encargado: gestionar todos los postulantes» y «Administrador» de Reclutamiento',
                'Publicar y cerrar vacantes, mover postulantes de etapa, rechazar, pedir documentos, contratar y convertir en empleado, ver el Tablero y los reportes.',
              ],
            },
            {
              cells: [
                'Entrevistador',
                'Grupo «Entrevistador»',
                'Ver a los postulantes que entrevista y sus documentos.',
              ],
            },
            {
              cells: [
                'Instructor de manejo',
                'Grupo de pruebas de manejo',
                'Calificar la prueba práctica y enviar el examen teórico, solo de postulantes en Prueba de Manejo.',
              ],
            },
            {
              cells: [
                'Doctor',
                'Grupo de examen médico',
                'Llenar la historia clínica y el resultado (Apto, No Apto o Apto Condicionado), solo de postulantes en Examen Médico.',
              ],
            },
          ],
        },
      ],
      callouts: [
        {
          kind: 'tip',
          text: 'Si el Director no tiene usuario o no hay aprobador configurado, Talento Humano puede aprobar para que la requisición no se atore.',
        },
      ],
    },
    {
      title: 'La Requisición de Personal',
      summary:
        'Se llena en tres pasos, se envía y pasa por dos aprobaciones antes de poder publicar la vacante.',
      paragraphs: [
        'El asistente tiene tres pasos: **1 Especificaciones** (tipo de requisición y motivo), **2 Puesto y perfil** (dirección, área, departamento y puesto, número de vacantes, proyecto, horario y el perfil del candidato) y **3 Equipo y observaciones** (cómputo, celular, uniformes, equipo de protección personal y etiquetas). Lleva la clave de formato **DA-F0-TH-006**.',
        'Al presionar **Enviar a aprobación** se asigna el **folio** (los borradores no gastan folio) y le llega una actividad al primer aprobador.',
      ],
      tables: [
        {
          title: 'Estados de una requisición',
          columns: ['Estado', 'Qué significa', 'Quién actúa', 'Qué sigue'],
          rows: [
            {
              tone: 'neutral',
              cells: [
                'Borrador',
                'Se está llenando; todavía no tiene folio.',
                'El solicitante',
                'Al enviarla pasa a «Aprobación Dirección».',
              ],
            },
            {
              tone: 'warning',
              cells: [
                'Aprobación Dirección',
                'Espera el visto bueno del Director de la Dirección del puesto.',
                'El Director',
                'Aprobada pasa a «Aprobación Final»; rechazada, a «Rechazada».',
              ],
            },
            {
              tone: 'info',
              cells: [
                'Aprobación Final',
                'La Dirección ya aprobó; falta el jefe inmediato del Director.',
                'El jefe del Director',
                'Aprobada queda «Aprobada»; rechazada, «Rechazada».',
              ],
            },
            {
              tone: 'success',
              cells: [
                'Aprobada',
                'Ya se puede publicar la vacante.',
                'Talento Humano',
                'Publica la vacante y recibe postulaciones.',
              ],
            },
            {
              tone: 'danger',
              cells: [
                'Rechazada',
                'No procede; guarda quién la rechazó y el motivo.',
                'El solicitante o Talento Humano',
                'Puede regresarla a Borrador, corregirla y enviarla otra vez.',
              ],
            },
          ],
        },
        {
          title: 'Tipos de requisición',
          columns: ['Tipo', 'Cuándo se usa', 'Pide además'],
          rows: [
            { cells: ['Puesto de nueva creación', 'Un puesto que no existía.', '—'] },
            {
              cells: [
                'Reposición de personal',
                'Alguien deja su puesto y hay que cubrirlo.',
                'El empleado a reemplazar (su puesto se llena solo).',
              ],
            },
            { cells: ['Nueva vacante', 'Una plaza más en un puesto que ya existe.', '—'] },
          ],
        },
      ],
      items: [
        'Motivos de la vacante: Retiro Voluntario, Cancelación de Contrato, Licencia por Maternidad, Terminación de Contrato, Promoción, Jubilación u Otro (con descripción).',
        'Si el solicitante es el propio Director, su envío cuenta como la aprobación de Dirección y pasa directo a «Aprobación Final».',
        'Una requisición Aprobada solo la regresa a Borrador Talento Humano (**Regresar a Borrador**); al hacerlo, la vacante publicada se cierra.',
      ],
      callouts: [
        {
          kind: 'warning',
          text: 'Si falta algo, Odoo no deja avanzar: «Completa los campos obligatorios: • Tipo de Requisición». Y si quien intenta aprobar no es el aprobador: «Esta requisición la debe aprobar {nombre}».',
        },
      ],
      screenshots: [SHOT.requisicion],
    },
    {
      title: 'Etapas del postulante',
      summary:
        'Cada postulante avanza por etapas; la barra de arriba de su ficha dice en cuál está y cuánto tiempo lleva ahí.',
      tables: [
        {
          title: 'Etapas configuradas en producción',
          columns: ['Etapa', 'Qué pasa aquí'],
          rows: [
            {
              cells: [
                'Nuevo · Calificación Inicial',
                'Llegó la postulación; se revisa si cumple el perfil.',
              ],
            },
            {
              cells: ['Primer Contacto', 'Se le llama o escribe. Desde aquí cuenta en el Tablero.'],
            },
            { cells: ['Pruebas Psicométricas', 'Se aplican las pruebas psicométricas.'] },
            {
              cells: [
                'Primera Entrevista · Examen Técnico / Conocimiento · entrevistas técnicas',
                'Entrevistas y exámenes del área según el puesto.',
              ],
            },
            {
              cells: [
                'Prueba de Manejo',
                'Solo puestos que manejan: el instructor califica la prueba práctica y se envía el examen teórico.',
              ],
            },
            { cells: ['Examen Médico', 'El doctor llena la historia clínica y el resultado.'] },
            {
              cells: [
                'Recolección de Documentos',
                'Se juntan los documentos del expediente («N de 23 entregados»).',
              ],
            },
            { cells: ['Propuesta de Contrato', 'Se le presenta la oferta.'] },
            {
              cells: [
                'Contratado',
                'Lleva la cinta CONTRATADO y la fecha de contratación; se convierte en empleado.',
              ],
            },
          ],
        },
      ],
      items: [
        '**Bloqueo por tiempo:** cada día Odoo revisa a quienes llevan más de **24 horas** en Primer Contacto, en Pruebas Psicométricas o en entrevista, y más de **48 horas** en Prueba de Manejo, sin una actividad agendada a futuro. Los marca como **bloqueados** y deja el mensaje «¡Ups! El candidato … sigue en espera. Quizás sea un buen momento para revisar su estatus. 😉».',
        'Un postulante bloqueado no se puede mover de etapa hasta quitar el bloqueo: «El postulante está bloqueado y no puede avanzar en el proceso hasta que el bloqueo sea resuelto o eliminado manualmente por un usuario autorizado.»',
        '**Rechazar** pide el motivo (por ejemplo «Declinó por Sueldo») y pone la cinta RECHAZADO; **Restaurar** lo regresa al proceso.',
        'Para evitar el bloqueo, agenda una actividad con fecha futura (una llamada, la entrevista).',
      ],
      screenshots: [
        SHOT.postulante,
        {
          src: `${RC}/reclutador/05-postulante-rechazado.webp`,
          width: 1394,
          height: 854,
          alt: 'Postulante rechazado con la cinta RECHAZADO, el motivo de rechazo y el botón Restaurar',
          hiDpi: true,
          markers: [
            { x: 4.1, y: 9.8, w: 6, h: 4.4, label: 'Restaurar' },
            { x: 31.7, y: 30, w: 31, h: 4, label: 'Motivo de rechazo' },
            { x: 93.3, y: 21.3, w: 10.6, h: 17.2, label: 'Cinta RECHAZADO' },
          ],
        },
      ],
    },
    {
      title: 'Prueba de manejo',
      summary:
        'Para puestos que manejan: 20 factores calificados del 1 al 5 más un examen teórico; se aprueba con 70 o más.',
      tables: [
        {
          title: 'Cómo se calcula la calificación',
          columns: ['Bloque', 'Factores', 'Vale'],
          rows: [
            {
              cells: [
                '1. Conocimiento, inspección y adaptación del vehículo',
                '5 (niveles, batería, llantas, cinturón y espejos, luces)',
                '10 puntos',
              ],
            },
            {
              cells: [
                '2. Destreza y habilidades en el manejo',
                '10 (arranque, puesta en marcha, línea recta, coordinación, cambios, pendientes, adelantamiento, embrague, frenos, parqueo en reversa)',
                '70 puntos',
              ],
            },
            {
              cells: [
                '3. Comportamiento del conductor frente al tránsito',
                '5 (reglamento, distancia, cambios de carril, uso de carriles, direccionales)',
                '20 puntos',
              ],
            },
            {
              cells: [
                'Resultado Examen Práctico (90%)',
                'La suma de los tres bloques, al 90 %',
                'hasta 90',
              ],
            },
            {
              cells: [
                'Resultado Examen Teórico',
                'La encuesta que contesta el candidato',
                'hasta 10',
              ],
            },
            {
              tone: 'success',
              cells: [
                'Calificación Final de la Prueba',
                'Práctico + teórico. Con **70 o más**: Aprobado; con menos, Reprobado',
                '100',
              ],
            },
          ],
        },
      ],
      items: [
        'Cada factor se califica: 1 Deficiente, 2 Malo, 3 Regular, 4 Bueno o 5 Excelente.',
        'La pestaña **Prueba de Manejo** aparece desde que el postulante llega a esa etapa.',
        '**Enviar Entrevista Teórica** le manda al candidato por correo el enlace a la evaluación teórica, con su tiempo límite.',
      ],
    },
    {
      title: 'Examen médico',
      summary:
        'El doctor llena la historia clínica en la ficha del postulante y marca si es Apto, No Apto o Apto Condicionado.',
      items: [
        'La pestaña **Historia Clínica General** aparece solo mientras el postulante está en **Examen Médico**.',
        'Secciones: Ficha de identificación, Antecedentes heredo familiares, personales no patológicos, patológicos y gineco-obstétricos, Padecimiento actual, Interrogatorio por aparatos y sistemas, Signos vitales (con el IMC calculado), Exploración física, Resultados de laboratorio, Diagnóstico, Tratamiento, Próxima cita y Pronóstico.',
        'Arriba, **Resultado del examen médico**: Apto, No Apto o Apto Condicionado.',
        '**Guardar** genera el reporte del examen médico en PDF.',
      ],
      callouts: [
        {
          kind: 'warning',
          text: 'La historia clínica son datos de salud: solo la ven el doctor y Recursos Humanos. En este manual las capturas se muestran vacías a propósito.',
        },
      ],
    },
    {
      title: 'Documentos y alta como empleado',
      summary:
        'El postulante entrega sus documentos en el mismo diálogo que usa Empleados; al contratarlo, pasan a su ficha de empleado.',
      paragraphs: [
        'El botón **Documentos** de la ficha del postulante abre el mismo diálogo que en Empleados: «N de 23 entregados», el estado de cada documento y **Descargar expediente (PDF)**.',
        'Con el postulante en **Contratado**, RH lo convierte en empleado: Odoo crea su ficha con su nombre, puesto, dirección, área y departamento del puesto, correo y celular personales y proyecto, y le copia los documentos. Arriba aparece el botón **Empleado** que abre su ficha.',
      ],
      items: [
        'Si después se sube un documento en el postulante, también llega al empleado; **Sincronizar Documentos** fuerza la copia.',
        'Para crear el empleado, el candidato necesita su **Apellido Paterno**: «El apellido paterno es obligatorio para crear el empleado.»',
      ],
      screenshots: [
        {
          src: `${RC}/reclutador/06-contratado-empleado.webp`,
          width: 1394,
          height: 854,
          alt: 'Postulante Contratado con la cinta CONTRATADO, la fecha de contratación y el botón Empleado',
          hiDpi: true,
          markers: [
            { x: 37.2, y: 2.9, w: 11.4, h: 4.2, label: 'Empleado: abre su ficha' },
            { x: 7.4, y: 9.8, w: 12.6, h: 4.4, label: 'Sincronizar Documentos' },
            { x: 79.9, y: 46.4, w: 32.2, h: 4, label: 'Fecha de contratación' },
            { x: 92.4, y: 21.3, w: 10.6, h: 17.2, label: 'Cinta CONTRATADO' },
          ],
        },
      ],
    },
    {
      title: 'Tablero de Reclutamiento',
      summary:
        'El mismo diseño que el Tablero de Empleados: cómo va el reclutamiento del periodo y dónde se atora.',
      paragraphs: [
        'Reclutamiento → **Dashboard**. Arriba eliges el **Periodo** (Este mes, Mes anterior, Últimos 3, 6 o 12 meses, Este año o fechas propias), el **Reclutador** y la **Dirección**. Toda cifra se puede tocar para ver los registros.',
      ],
      tables: [
        {
          title: 'Qué muestra el Tablero',
          columns: ['Bloque', 'Qué cuenta'],
          rows: [
            {
              cells: [
                'Tarjetas',
                'Postulaciones (desde primer contacto), En proceso, Contratados, Rechazados (incluye declinaciones), Vacantes abiertas y Requisiciones por aprobar.',
              ],
            },
            {
              cells: [
                'Requiere atención',
                'Candidatos sin avanzar en más de 7 días, vacantes abiertas hace más de 30 días y vacantes sin postulantes en 14 días.',
              ],
            },
            {
              cells: [
                'Desempeño',
                'Días para contratar (mediana), Cobertura de vacante, Conversión (de las postulaciones del periodo, cuántas se contrataron) y Retención a 90 días.',
              ],
            },
            {
              cells: [
                'Embudo',
                'Cuántos candidatos llegaron a cada etapa y qué porcentaje pasa a la siguiente.',
              ],
            },
            {
              cells: [
                'Mes a mes · Cuellos de botella',
                'Postulaciones y contrataciones de 6 meses, y la etapa más lenta.',
              ],
            },
            {
              cells: [
                'Fuentes · ¿Por qué no se concreta?',
                'De dónde vienen los contratados y los motivos de rechazo.',
              ],
            },
            {
              cells: [
                'Equipo de reclutamiento',
                'Por reclutador: vacantes activas, postulaciones, contratados, conversión, días para contratar y sin avanzar.',
              ],
            },
          ],
        },
      ],
      screenshots: [SHOT.tablero],
    },
    {
      title: 'Preguntas frecuentes',
      items: [
        '¿Por qué no puedo aperturar la vacante?: La requisición todavía no está Aprobada.',
        '¿Por qué no puedo mover a un postulante?: Está bloqueado por tiempo en su etapa. Revisa su caso, quita el bloqueo y agenda la siguiente actividad.',
        '¿Por qué no veo la pestaña Prueba de Manejo o Historia Clínica?: Solo aparecen cuando el postulante llega a esa etapa.',
        '¿Por qué no se crea el empleado?: Al candidato le falta el Apellido Paterno.',
        '¿Dónde quedan los documentos del postulante?: En su botón Documentos y, al contratarlo, también en su ficha de empleado.',
      ],
    },
  ],
  technicalDoc: [
    {
      title: 'Arquitectura',
      paragraphs: [
        'Base: `hr_recruitment` y `survey` (Odoo 18). Extensión propia: `hr_recruitment_estevez`: requisición con doble aprobación, etapas propias con bloqueo por tiempo, prueba de manejo, historia clínica, documentos del postulante (mismo mixin que Empleados, `hr_estevez`), Tablero de Reclutamiento y conversión a empleado.',
      ],
    },
    {
      title: 'Modelo de datos',
      items: [
        'hr.requisition: folio (al enviar), tipo, motivo, puesto en cascada (dirección → área → departamento → puesto), vacantes, perfil, equipo (cómputo, celular, uniformes, EPP, software), aprobaciones con fecha y quién, motivo de rechazo y publicación de la vacante.',
        'hr.applicant: nombre en tres campos, proyecto, fuente, prueba de manejo (20 factores, promedios por bloque, resultado), historia clínica y `aptitude_state` (Apto / No Apto / Apto Condicionado).',
        'hr.applicant.document: una fila por documento requerido; hr.applicant.stage.history: el historial de etapas para medir tiempos.',
        'hr.recruitment.executive.dashboard: todas las cifras del Tablero (`get_dashboard_data`).',
      ],
    },
    {
      title: 'Automatizaciones',
      items: [
        'Diario — «Check First Contact Stage», «Check Psychometric Tests Stage» y «Check Interview Stage»: bloquean a quien lleva más de 24 h en esa etapa sin actividad futura.',
        'Cada 2 días — «Check Driving Test Stage»: lo mismo con 48 h en Prueba de Manejo.',
        'Al enviar, aprobar o rechazar una requisición: actividad al siguiente aprobador y mensaje al solicitante.',
        'Al subir un documento en el postulante: copia al empleado ligado.',
      ],
    },
    {
      title: 'Seguridad',
      items: [
        'Cada requisición, documento e historial de etapas pertenece a una empresa y solo se ve desde las empresas activas del usuario.',
        'Solo el aprobador pendiente puede aprobar o rechazar; sin aprobador configurado, Talento Humano.',
        'El instructor de manejo y el doctor solo ven postulantes en su etapa.',
        'El rol «Reclutamiento: consultar y convertir contratados» ve todo, pero solo puede crear el empleado de un postulante Contratado.',
      ],
    },
    {
      title: 'Estado actual',
      statusItems: [
        { label: 'Etapas, bloqueo por tiempo y Tablero de Reclutamiento', tone: 'done' },
        { label: 'Documentos del postulante y conversión a empleado', tone: 'done' },
        { label: 'Prueba de manejo y examen médico', tone: 'done' },
        {
          label: 'Requisición de Personal',
          text: 'Funciona con su doble aprobación; en producción todavía casi no se usa (hay una sola, en borrador).',
          tone: 'partial',
        },
      ],
    },
  ],
  manualOverview: {
    roleColumns: ['Solicitante', 'Aprobador', 'Reclutador', 'Instructor de manejo', 'Doctor'],
    rows: [
      { capability: 'Crear y enviar una requisición', values: ['Sí', 'Sí', 'Sí', '—', '—'] },
      {
        capability: 'Aprobar o rechazar una requisición',
        values: ['—', 'Sí, si le toca', 'Si no hay aprobador', '—', '—'],
      },
      { capability: 'Publicar y cerrar la vacante', values: ['—', '—', 'Sí', '—', '—'] },
      {
        capability: 'Ver postulantes',
        values: ['—', '—', 'Todos', 'En Prueba de Manejo', 'En Examen Médico'],
      },
      { capability: 'Mover de etapa, rechazar y restaurar', values: ['—', '—', 'Sí', '—', '—'] },
      { capability: 'Documentos del postulante', values: ['—', '—', 'Sí', '—', '—'] },
      { capability: 'Calificar la prueba de manejo', values: ['—', '—', '—', 'Sí', '—'] },
      { capability: 'Historia clínica', values: ['—', '—', '—', '—', 'Sí'] },
      { capability: 'Convertir en empleado', values: ['—', '—', 'Sí', '—', '—'] },
      { capability: 'Tablero y reportes', values: ['—', '—', 'Sí', '—', '—'] },
    ],
  },
  userManual: [
    {
      id: 'solicitante',
      name: 'Solicitante',
      summary: 'Pide formalmente la plaza que necesita tu área y sigue su aprobación.',
      steps: [
        {
          title: 'Llenar la requisición en tres pasos',
          summary: 'El asistente te lleva paso a paso y no deja avanzar si falta algo.',
          description: [
            'Abre Reclutamiento → **Requisición de Personal** y presiona **Nuevo**. Tus datos de solicitante (empresa, puesto, dirección y área) se llenan solos.',
            '**Paso 1, Especificaciones:** elige el **Tipo de Requisición** y el motivo de la vacante. Si es una reposición, elige al empleado que se va: su puesto se llena solo.',
            '**Paso 2, Puesto y perfil:** elige en cascada la **Dirección**, el **Área** y el **Departamento del Puesto**, y el **Puesto Solicitado**; el **Número de Vacantes**, el proyecto y el horario. En el perfil: género, rango de edad, años de experiencia, escolaridad, software y funciones generales.',
            '**Paso 3, Equipo y observaciones:** marca si requiere equipo de cómputo o celular y elige uniformes, equipo de protección personal y etiquetas.',
            'Presiona **Enviar a aprobación**. La requisición toma su folio y pasa a «Aprobación Dirección».',
          ],
          fields: [
            {
              name: 'Tipo de Requisición',
              what: 'Puesto de nueva creación, Reposición de personal o Nueva vacante.',
              required: true,
            },
            { name: 'Empleado a reemplazar', what: 'Solo en una reposición.', required: true },
            { name: 'Tipo de Puesto', what: 'Administrativo u Operativo.', required: true },
            {
              name: 'Dirección, Área y Puesto Solicitado',
              what: 'Dónde va la plaza, en cascada.',
              required: true,
            },
            {
              name: 'Número de Vacantes',
              what: 'Cuántas personas necesitas (1 o más).',
              required: true,
            },
            { name: 'Rango de edad', what: 'De 18 a 60 años; el máximo mayor que el mínimo.' },
          ],
          businessRules: [
            'El motivo «Otro» pide escribir la descripción.',
            'Si eres el Director de la Dirección, tu envío cuenta como la primera aprobación.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Si falta algo, Odoo responde «Completa los campos obligatorios:» con la lista. El rango de edad: «La edad mínima no puede ser menor a 18 años» y «La edad máxima no puede exceder los 60 años».',
            },
          ],
          screenshots: [SHOT.requisicion],
        },
        {
          title: 'Seguir y corregir tu requisición',
          summary: 'La barra de estados te dice en qué aprobación va.',
          description: [
            'En Requisición de Personal abre tu requisición: arriba ves **Borrador → Aprobación Dirección → Aprobación Final → Aprobada**.',
            'Cada aprobación o rechazo te llega como mensaje en la requisición.',
            'Si te la rechazan, ves quién y el **Motivo de rechazo**. Presiona **Corregir y reenviar**: regresa a Borrador para corregirla y enviarla otra vez.',
          ],
          pendingScreenshots: true,
        },
      ],
    },
    {
      id: 'aprobador',
      name: 'Aprobador (Director y su jefe)',
      summary: 'Da el visto bueno a las requisiciones de su Dirección en dos pasos.',
      steps: [
        {
          title: 'Aprobar o rechazar',
          summary: 'Te llega una actividad «Aprobar requisición de personal» cuando te toca.',
          description: [
            'Abre la actividad o la requisición. Revisa el puesto, las vacantes y el perfil.',
            'Si eres el Director y está en «Aprobación Dirección», presiona **Aprobar**: pasa a «Aprobación Final» y le llega al jefe del Director.',
            'Si eres el jefe del Director y está en «Aprobación Final», presiona **Aprobación final**: queda **Aprobada** y Talento Humano ya puede aperturar la vacante.',
            'Para rechazar presiona **Rechazar** y escribe el **Motivo del rechazo**: le llega al solicitante.',
          ],
          businessRules: [
            'Solo el aprobador pendiente puede aprobar; si otra persona lo intenta: «Esta requisición la debe aprobar {nombre}.»',
            'Rechazar siempre pide el motivo.',
          ],
          pendingScreenshots: true,
        },
      ],
    },
    {
      id: 'reclutador',
      name: 'Reclutador (Talento Humano)',
      summary:
        'Publica vacantes, lleva a los postulantes por sus etapas y los convierte en empleados.',
      steps: [
        {
          title: 'Revisar el Tablero de Reclutamiento',
          summary: 'Tu punto de partida: qué entró, qué se atora y cómo va cada reclutador.',
          description: [
            'Abre Reclutamiento → **Dashboard**. Elige el **Periodo**, y si quieres un **Reclutador** o una **Dirección**.',
            'Empieza por **Requiere atención**: los candidatos sin avanzar en más de 7 días y las vacantes que llevan mucho tiempo abiertas.',
            'Revisa el **Embudo** (dónde se quedan los candidatos) y los **Cuellos de botella** (la etapa más lenta).',
          ],
          callouts: [
            {
              kind: 'tip',
              text: 'La tabla Equipo de reclutamiento se ordena por cualquier columna: ordénala por «Sin avanzar» para ver quién necesita apoyo.',
            },
          ],
          screenshots: [SHOT.tablero],
        },
        {
          title: 'Publicar o cerrar la vacante',
          summary: 'Solo una requisición Aprobada se puede aperturar.',
          description: [
            'Abre la requisición **Aprobada** y presiona **Aperturar Vacante**: queda la fecha de publicación y el puesto se publica en la página de empleos.',
            'Cuando se cubre, presiona **Cerrar Vacante**: queda la fecha de cierre.',
            'En Postulaciones → **Por puestos de trabajo** ves cada puesto con la cinta PUBLICADO, sus nuevas postulaciones, cuántas plazas faltan por reclutar y el enlace a su página.',
          ],
          businessRules: [
            'Si la requisición no está aprobada: «Solo puedes publicar vacantes aprobadas».',
          ],
          screenshots: [
            {
              src: `${RC}/reclutador/02-puestos.webp`,
              width: 1394,
              height: 854,
              alt: 'Puestos de trabajo en tarjetas con la cinta PUBLICADO, nuevas postulaciones y plazas por reclutar',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Ver las postulaciones por etapa',
          summary: 'Todas las postulaciones agrupadas por etapa, con su evaluación en estrellas.',
          description: [
            'Abre Postulaciones → **Todas las postulaciones**. La lista viene agrupada por **Etapa**: Nuevo, Calificación Inicial, Primer Contacto, Pruebas Psicométricas, entrevistas, Prueba de Manejo, Examen Médico, Recolección de Documentos…',
            'Cada fila trae el nombre, cuándo aplicó, el puesto, el candidato, la evaluación (estrellas) y las etiquetas.',
            'En **Candidatos** ves a cada persona una sola vez, aunque se haya postulado a varios puestos.',
          ],
          screenshots: [
            {
              src: `${RC}/reclutador/03-postulaciones-por-etapa.webp`,
              width: 1394,
              height: 854,
              alt: 'Lista de postulaciones agrupada por etapa con fecha, puesto, candidato y evaluación',
              hiDpi: true,
            },
            {
              src: `${RC}/reclutador/07-candidatos.webp`,
              width: 1394,
              height: 854,
              alt: 'Candidatos en tarjetas',
              hiDpi: true,
            },
          ],
        },
        {
          title: 'Mover a un postulante de etapa',
          summary: 'Abres su ficha y eliges la siguiente etapa en la barra de arriba.',
          description: [
            'Abre la postulación. La barra de arriba muestra las etapas y cuánto lleva en la actual (por ejemplo «1d y 35min»).',
            'Presiona la siguiente etapa. Cuando llega a **Prueba de Manejo** o **Examen Médico**, aparece su pestaña para el instructor o el doctor.',
            'Usa **WhatsApp** para escribirle desde Odoo y agenda la siguiente actividad para que no se bloquee.',
          ],
          businessRules: [
            'Más de 24 h en Primer Contacto, Pruebas Psicométricas o entrevista (48 h en Prueba de Manejo) sin actividad futura: queda bloqueado y no se puede mover hasta quitar el bloqueo.',
          ],
          screenshots: [SHOT.postulante],
        },
        {
          title: 'Pedir y revisar sus documentos',
          summary: 'El botón Documentos lleva la cuenta de lo que ya entregó.',
          description: [
            'En la ficha presiona **Documentos**: ves «N de 23 entregados» y cada documento con su estado.',
            'Sube lo que te entregue con **Subir archivo**, y con **Descargar expediente (PDF)** juntas todo en un solo PDF.',
          ],
          pendingScreenshots: true,
        },
        {
          title: 'Rechazar o restaurar',
          summary: 'Rechazar pide el motivo; Restaurar lo regresa al proceso.',
          description: [
            'Presiona **Rechazar** y elige el motivo (por ejemplo «Declinó por Sueldo» si fue el candidato quien no aceptó).',
            'La ficha queda con la cinta RECHAZADO y el **Motivo de rechazo**. Con **Restaurar** vuelve al proceso.',
          ],
          screenshots: [
            {
              src: `${RC}/reclutador/05-postulante-rechazado.webp`,
              width: 1394,
              height: 854,
              alt: 'Postulante rechazado con el motivo de rechazo y el botón Restaurar',
              hiDpi: true,
              markers: [
                { x: 4.1, y: 9.8, w: 6, h: 4.4, label: 'Restaurar' },
                { x: 31.7, y: 30, w: 31, h: 4, label: 'Motivo de rechazo' },
              ],
            },
          ],
        },
        {
          title: 'Contratar y convertir en empleado',
          summary: 'En Contratado, creas su ficha de empleado con sus documentos.',
          description: [
            'Mueve al postulante a **Contratado**: queda la cinta CONTRATADO y la **Fecha de contratación**.',
            'Crea el empleado desde la postulación. Odoo llena su ficha con su nombre, puesto, organización, correo y celular personales y proyecto, y le copia los documentos.',
            'Arriba aparece el botón **Empleado** que abre su ficha. Desde ahí sigue el manual de **Empleados** (contrato, ajustes, aprobadores).',
          ],
          businessRules: [
            'Sin Apellido Paterno no se crea: «El apellido paterno es obligatorio para crear el empleado.»',
          ],
          screenshots: [
            {
              src: `${RC}/reclutador/06-contratado-empleado.webp`,
              width: 1394,
              height: 854,
              alt: 'Postulante Contratado con el botón Empleado y la fecha de contratación',
              hiDpi: true,
              markers: [
                { x: 37.2, y: 2.9, w: 11.4, h: 4.2, label: 'Empleado: abre su ficha' },
                { x: 79.9, y: 46.4, w: 32.2, h: 4, label: 'Fecha de contratación' },
              ],
            },
          ],
        },
        {
          title: 'Reportes',
          summary: 'Análisis, Informe General e Informe de vacantes ofertadas.',
          description: [
            'Reclutamiento → Reportes → **Informe General**: cada postulación con fecha, reclutador, candidato y puesto.',
            '**Informe General Vacantes Ofertadas**: por vacante, su objetivo, total de postulaciones, en proceso, contratados y rechazados.',
            '**Análisis de reclutamiento**: tabla y gráfica que se agrupan como quieras (puesto, etapa, mes, reclutador).',
          ],
          screenshots: [
            {
              src: `${RC}/reclutador/09-informe-general.webp`,
              width: 1394,
              height: 854,
              alt: 'Informe General de postulaciones con fecha, reclutador, candidato y puesto',
              hiDpi: true,
            },
          ],
        },
      ],
    },
    {
      id: 'instructor-manejo',
      name: 'Instructor de manejo',
      summary:
        'Califica la prueba práctica y envía el examen teórico de quienes están en Prueba de Manejo.',
      steps: [
        {
          title: 'Calificar la prueba de manejo',
          summary: '20 factores del 1 al 5; Odoo calcula los promedios y el resultado.',
          description: [
            'Abre la postulación (en etapa **Prueba de Manejo**) y la pestaña **Prueba de Manejo**.',
            'Llena **Información del evaluador** y **Información de la licencia** (tipo, número de licencia y número de unidad).',
            'Califica cada factor de los tres bloques: 1 Deficiente, 2 Malo, 3 Regular, 4 Bueno o 5 Excelente. Odoo calcula el promedio de cada bloque.',
            'Presiona **Enviar Entrevista Teórica**: al candidato le llega el enlace a la evaluación teórica.',
            'Con el teórico contestado, Odoo calcula la **Calificación Final de la Prueba** y el **Resultado Final** (Aprobado con 70 o más). Presiona **Guardar Información**.',
          ],
          businessRules: [
            'Práctico: Conocimiento 10 + Destreza 70 + Comportamiento 20 puntos, al 90 %. Teórico: hasta 10 puntos.',
          ],
          screenshots: [
            {
              src: `${RC}/instructor-manejo/01-prueba-de-manejo.webp`,
              width: 1314,
              height: 1651,
              alt: 'Pestaña Prueba de Manejo vacía: evaluador, licencia, los tres bloques de factores y el resultado final',
              hiDpi: true,
              markers: [
                { x: 50, y: 4.3, w: 15.4, h: 2.2, label: 'Enviar Entrevista Teórica' },
                { x: 57, y: 44.8, w: 16, h: 3, label: 'Promedio Conocimiento (10 puntos)' },
                { x: 56.6, y: 68.1, w: 15, h: 3, label: 'Promedio Destreza (70 puntos)' },
                { x: 56.4, y: 82.7, w: 14.6, h: 3.8, label: 'Promedio Comportamiento (20 puntos)' },
                {
                  x: 56.2,
                  y: 91.9,
                  w: 14.4,
                  h: 4.8,
                  label: 'Calificación y Resultado Final (70 para aprobar)',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'doctor',
      name: 'Doctor',
      summary:
        'Llena la historia clínica y el resultado del examen médico de quienes están en Examen Médico.',
      steps: [
        {
          title: 'Llenar la historia clínica',
          summary: 'Una sola pestaña con toda la historia; al guardar, sale el PDF.',
          description: [
            'Abre la postulación (en etapa **Examen Médico**) y la pestaña **Historia Clínica General**.',
            'Llena la **Ficha de identificación** y los **Antecedentes** (heredo familiares, personales no patológicos y patológicos, gineco-obstétricos).',
            'Captura el **Padecimiento actual**, el **Interrogatorio por aparatos y sistemas**, los **Signos vitales** (Odoo calcula el IMC con el peso y la talla) y la **Exploración física**.',
            'Escribe los resultados de laboratorio, el **Diagnóstico**, el **Tratamiento**, la **Próxima cita** y el **Pronóstico**.',
            'Arriba marca el **Resultado del examen médico**: Apto, No Apto o Apto Condicionado. Presiona **Guardar** para generar el PDF.',
          ],
          callouts: [
            {
              kind: 'warning',
              text: 'Son datos de salud: no los compartas fuera de Odoo. La captura de este manual está vacía a propósito.',
            },
          ],
          screenshots: [
            {
              src: `${RC}/doctor/01-historia-clinica.webp`,
              width: 1298,
              height: 3253,
              alt: 'Pestaña Historia Clínica General vacía con todas sus secciones y el botón Guardar',
              hiDpi: true,
              markers: [
                {
                  x: 50,
                  y: 3.4,
                  w: 99,
                  h: 2.2,
                  label: 'Resultado: Apto, No Apto o Apto Condicionado',
                },
                { x: 24.4, y: 12.5, w: 48.8, h: 13.8, label: 'Ficha de identificación' },
                { x: 24.4, y: 75.8, w: 48.8, h: 12.2, label: 'Signos vitales (calcula el IMC)' },
                { x: 50, y: 98.8, w: 7, h: 1.8, label: 'Guardar (genera el PDF)' },
              ],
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
      role: 'Solicitante',
      summary: 'Pedir formalmente que se cubra una plaza y enviarla a aprobación.',
      steps: [
        {
          title: 'Abre el asistente',
          description: 'Reclutamiento → Requisición de Personal → Nuevo.',
        },
        {
          title: 'Paso 1 — Especificaciones',
          description: 'Tipo de Requisición y motivo (en una reposición, el empleado que se va).',
        },
        {
          title: 'Paso 2 — Puesto y perfil',
          description:
            'Dirección, Área, Departamento y Puesto Solicitado; número de vacantes y el perfil.',
        },
        {
          title: 'Paso 3 — Equipo y envío',
          description:
            'Equipo de cómputo, celular, uniformes y EPP; presiona Enviar a aprobación. Le llega al Director.',
        },
      ],
    },
    {
      id: 'contratar-postulante',
      featuredLabel: 'Contratar a un postulante',
      title: 'Contratar a un postulante y darlo de alta',
      role: 'Reclutador',
      summary: 'Del examen médico a su ficha de empleado, con sus documentos.',
      steps: [
        {
          title: 'Junta sus documentos',
          description:
            'En Recolección de Documentos: botón Documentos hasta completar los que pide RH.',
        },
        {
          title: 'Contrátalo',
          description: 'Mueve la postulación a Contratado: queda la fecha de contratación.',
        },
        {
          title: 'Crea el empleado',
          description:
            'Desde la postulación, crea el empleado: Odoo copia sus datos y documentos. Revisa que tenga Apellido Paterno.',
        },
        {
          title: 'Sigue en Empleados',
          description: 'Botón Empleado → completa su ficha y créale su Contrato Inicial.',
        },
      ],
    },
    {
      id: 'aprobar-requisicion',
      title: 'Aprobar una requisición',
      role: 'Aprobador',
      summary: 'Dar el visto bueno de Dirección y la aprobación final.',
      steps: [
        { title: 'Abre la actividad', description: '«Aprobar requisición de personal».' },
        { title: 'Revisa', description: 'Puesto, vacantes, perfil y equipo.' },
        {
          title: 'Decide',
          description: 'Aprobar (Director) o Aprobación final (su jefe), o Rechazar con motivo.',
        },
      ],
    },
  ],
};
