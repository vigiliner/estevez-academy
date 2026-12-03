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
