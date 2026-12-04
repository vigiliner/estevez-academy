# Revisión final con RH (al terminar la migración de todos los módulos)

> **Recordatorio:** esta revisión se hace **una sola vez, al final**, cuando todos los módulos estén migrados (Tiempo personal, Empleados con Contratos, Reclutamiento, Asistencia y Dashboards). Cada etapa agrega aquí sus puntos. Así la compañera de RH revisa todo de una vez, con una sola lista.

## Qué decirle a la compañera de RH

> "Hola. Estamos terminando los manuales del Academy de Odoo. Te pido tres cosas:
>
> 1. **Leer cada manual como lo haría un empleado nuevo** y marcar todo lo que no coincida con cómo trabajamos hoy: pasos, nombres de botones, quién aprueba, mensajes.
> 2. **Responder las preguntas de abajo.** Lo que confirmes se agrega al manual. Mientras tanto no se publica nada que no esté confirmado.
> 3. **Revisar las capturas:** todas son de producción, pero con nombres y fotos ficticios. Avísanos si alguna muestra algo que no debería verse."

## Cómo se trabaja con sus respuestas

1. Sus respuestas se pasan al manual de cada módulo como contenido definitivo, sin dejar "pendiente por validar".
2. Lo que ella marque como incorrecto se corrige con la fuente: producción en modo lectura o el código de los módulos.
3. Se vuelve a correr la verificación de `docs/guia-manual-por-modulo.md` (sección 5) y se publica con un Pull Request.

## Capturas que faltan (piden un usuario de pruebas o Laboratorio)

Antes de la revisión final, pedir a TI **un usuario de pruebas ligado a un empleado ficticio** (que no se sincronice con System ni con Drive), o acceso a **Laboratorio**. Con eso se toman en una sola corrida todas las capturas que en producción solo aparecen haciendo una acción.

## Preguntas por módulo

### Tiempo personal (Etapa 1, terminada el 2026-12-03)

**Preguntas para RH**

1. ¿Para qué se usan hoy "Permiso con goce de sueldo", "Permiso sin goce de sueldo" y "Txt"?
2. En "Solicitar permiso" aparece "Incapacidad" como tipo de permiso. ¿Se debe usar, o siempre "Registrar incapacidad"?
3. ¿Exigen siempre el folio IMSS y el certificado para validar una incapacidad?
4. En Odoo no hay días festivos cargados para 2026 (sí los hay de 2025). ¿Quién los carga? Mientras falten, Odoo los cuenta como días hábiles.
5. ¿Se ocultan los menús "Reportes → Balance" y "Configuración → Planes de acumulación", que no se usan?
6. ¿Nos comparten un correo real de aprobación (lo enmascaramos) para mostrarlo en el manual?
7. Confirmar la tabla de días por antigüedad y que los días vencen a los 18 meses.

**Capturas que faltan**

- El selector "¿Qué quieres registrar?" de "Nueva solicitud".
- Los correos que llegan al jefe y al empleado.
- La actividad "por aprobar" del jefe.
- Una solicitud en "Por aprobar RH".
- "Imprimir formato" y "Subir firmado".

**Para TI (no es del manual)**

- El rol "RH – Atracción de Talento" podría validar incapacidades y ver los saldos de todos. Se infirió del código y no está probado.
- Conviene una API key de Odoo **solo de lectura** para el MCP.

### Empleados con Contratos (Etapa 2, terminada el 2026-12-04)

**Preguntas para RH**

1. ¿El expediente en Google Drive ya está activo para todos? El módulo está instalado desde el 2026-12-01, pero en modo lectura no se puede confirmar si cada empleado ya tiene su carpeta. Si ya está activo, se agrega al manual el botón **Drive** de la ficha.
2. En Configuración → Tipos de contrato hay dos «Determinado» y varios en inglés (Permanent, Temporary, Seasonal, Part-Time, Apprenticeship). ¿Cuáles se usan? En el manual solo aparecen Determinado, Indeterminado y Por Proyecto.
3. El menú Empleados → Configuración → Empleado → «System incidents» está en inglés. ¿Lo traducimos a «Incidencias de System», como en Tiempo personal?
4. ¿Qué fracción del artículo 47 sugiere Odoo para cada tipo de acta? ¿Es la que RH usa siempre?
5. ¿Cuándo se usa el **Addendum** y cuándo un contrato nuevo?
6. ¿Préstamos y anticipos se van a usar? Hoy la pestaña está oculta en la ficha.
7. Hay contratos cancelados heredados con el nombre «Contrato Final» y una duración de 30 días. ¿Se corrigen o se dejan así?

**Capturas que faltan**

- «Nuevo» empleado (alta) y la confirmación «¿Estás seguro de que deseas guardar un empleado nuevo?».
- El diálogo **Documentos** del expediente, con «N de 23 entregados».
- El diálogo **Nueva acta** y la ventana con el detalle de un acta.
- El diálogo **Archivar Empleado** (Dar de baja) y el de **Dar de alta**.
- **Generar Contrato** y **Addendum** (el Word que se descarga).
- El **Directorio** y la ficha pública, vistos con un usuario de empleado (sin RH).

**Decidido**

- La captura del Tablero de Empleados lleva **cifras ficticias** (el capturador cambia la respuesta de `get_dashboard_data` antes de mostrarla): el sitio es público y no se exponen indicadores internos.

### Reclutamiento (Etapa 3, terminada el 2026-12-04)

**Preguntas para RH**

1. En producción hay **una sola Requisición de Personal** (un borrador de prueba). ¿Ya se usa el flujo de requisiciones o todavía se pide la plaza por fuera?
2. ¿Quién debe poder levantar una requisición? Hoy solo quien tiene acceso a Reclutamiento (al menos Entrevistador).
3. Las etapas se ven así: Nuevo, Calificación Inicial, Primer Contacto, Pruebas Psicométricas, Primera Entrevista, Examen Técnico / Conocimiento, «Primera Entrevista / Técnica», «Tercera Entrevista / Técnica», «Segunda Entrevista / Técnica», Prueba de Manejo… ¿El orden y los nombres de las entrevistas técnicas son correctos? (Parece que «Second Interview» quedó traducida como «Primera Entrevista / Técnica».)
4. El bloqueo por tiempo de «entrevista» busca la primera etapa cuyo nombre contiene «entrevista». ¿Cuál es la que RH quiere vigilar?
5. Nadie tiene hoy el grupo «Supervisor: Pruebas de Manejo». ¿Quiénes son los instructores de manejo y los doctores que usan Odoo?
6. El examen teórico se suma tal cual (hasta 10 puntos). ¿La encuesta teórica califica sobre 10?
7. Hay fuentes de reclutamiento con nombre de persona (referidos). ¿Se quedan así?

**Capturas que faltan**

- La Requisición en los pasos 1 y 3, en Aprobación Dirección, Aprobación Final, Aprobada y Rechazada (con el motivo).
- El diálogo **Documentos** del postulante.
- Un postulante **bloqueado** por tiempo y el mensaje que deja Odoo.
- El correo de la evaluación teórica de manejo.

**Decidido**

- La historia clínica y la prueba de manejo se capturan **vacías** (el capturador deja en blanco todo campo de esas pestañas): son datos de salud y de evaluación de una persona real.
- El Tablero de Reclutamiento lleva **cifras ficticias**, como el de Empleados.

### Asistencia (Etapa 4, terminada el 2026-12-04)

**Preguntas para RH**

1. ¿Quiénes son hoy los **aprobadores de asistencia** de Talento Humano, y todos los empleados tienen uno asignado?
2. Hay una geocerca **«Remoto – Casa …»** (la casa de un colaborador). ¿Es correcto que exista? En el manual no se publica.
3. ¿La regla de la asistencia automática (08:00–08:09 y 18:00–18:30 en Filiberto 46) sigue vigente y para quiénes?
4. ¿Se usa el **kiosco**? En Ajustes está configurado (selección manual), pero no encontramos uso.

**Capturas que faltan**

- El **botón de asistencia** del celular (marcar entrada y salida) y **Mis asistencias**: piden un usuario de pruebas ligado a un empleado ficticio.
- **Registrar asistencia manual** y la **bitácora manual** (el único registro manual en producción es una prueba de TI).
- **Notificaciones de WhatsApp**: la pantalla crea un registro al abrirse, así que no se abre en producción.
- Un **intento fallido** con su foto (hoy no hay) y la previsualización de un reporte.

**Decidido**

- Las fotos de la cara (asistencias, intentos y rostros registrados) se cambian por una silueta; el **mapa de cada checada se oculta**; en las listas el puesto se cambia por puestos comunes ficticios, porque un puesto único con su hora real identifica a la persona; el Tablero lleva cifras ficticias.
- Ajustes se captura solo hasta Jornada: abajo está la URL del kiosco con su token secreto.
- Modo de asistencia se captura solo con las tarjetas y la regla: la lista de abajo dice qué directivos tienen asistencia automática.
