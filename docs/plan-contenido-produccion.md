# Plan: contenido real y capturas de producción para los manuales de Odoo (Academy)

> Fecha: 2026-12-03 · Versión 2, con las respuestas del equipo · Estado: **esperando "adelante"**. No se ha modificado ningún archivo del repo ni ningún registro en Odoo.
> Fuentes: (1) MCP `odoo-ai-hub` contra **producción, solo lectura** (`search_records` sobre configuración: tipos de ausencia, grupos/roles, menús, modelos y campos; **no** se leyeron solicitudes ni expedientes de personas); (2) código de los módulos en `estevez-odoo-erp/addons/custom` (rama más reciente local: `origin/laboratory`, 2026-12-01); (3) el Academy actual.
>
> Convención de este documento:
>
> - ✅ **Confirmado en producción** (MCP).
> - 🧩 **Confirmado en código** (versión local más reciente; producción corre una versión un poco más nueva, ver Riesgos).
> - ❓ **Pendiente por validar**.

---

## Contexto

El diseño del Academy ya está terminado. Falta el **contenido**. El cliente pide capturas de producción en alta calidad y manuales súper explícitos: campos, obligatorios, estados, quién aprueba y qué ve cada rol. Las prioridades son Contratos, Empleados, Reclutamiento, Dashboard y Tiempo personal. Además, Tiempo personal debe documentarse de punta a punta.

**Hallazgo que cambia el enfoque:** el manual actual de Tiempo personal describe un Odoo estándar, con asignaciones de días, planes de acumulación y 7 tipos. **Producción no funciona así.**

- Hay 0 asignaciones y 0 planes de acumulación.
- Los saldos de vacaciones se calculan solos por antigüedad (LFT) en "periodos".
- Hay 11 tipos de ausencia activos.
- Una parte de las solicitudes llega sincronizada desde el sistema anterior ("System") y es de solo lectura en Odoo.

Por eso el piloto es una reescritura casi total, no un retoque.

---

## 0. Decisiones del equipo (2026-12-03), obligatorias en todo el plan

| #   | Decisión                                                                                                                                                          | Cómo se refleja                                                                                                                                                                                    |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | **Repo y sitio públicos**: ningún dato real de empleados en el repo ni en el sitio                                                                                | Enmascarado automático en **todas** las capturas, lista de palabras prohibidas, revisión imagen por imagen **contigo** antes de cualquier commit, y maestros PNG siempre fuera del repo (§5)       |
| D2  | **Odoo es el flujo oficial**; System sale pronto                                                                                                                  | Los manuales documentan el flujo de Odoo. System queda en una sola sección corta, "Transición: solicitudes que vienen de System", aislada para poder borrarla con un cambio de una línea (§3.1)    |
| D3  | Capturas con **Playwright (opción B)** usando **tu sesión** (tú inicias sesión), **sin "Login as"**                                                               | §5. Además entrego la lista exacta de pantallas de empleado o jefe que tu usuario no permite capturar (§5.3)                                                                                       |
| D4  | MCP con API key ligada a tu usuario (puede escribir)                                                                                                              | Uso **solo** `search_records` sobre configuración. El **guard de escrituras** de Playwright está activo desde la primera corrida y no se puede apagar                                              |
| D5  | **Documentar producción tal como está**, aunque sea confusa                                                                                                       | Los dos "Vacaciones", "Paid Time Off", "Unpaid" y los menús vacíos se documentan como están, con un aviso de "pendiente por validar", y siguen en las preguntas (§7). Nada se oculta ni se inventa |
| D6  | Ejecutar **Etapa 0 completa más una corrida de prueba con 1 pantalla** (Mi tiempo personal) y esperar tu confirmación                                             | §6                                                                                                                                                                                                 |
| D7  | Mostrar cada cambio antes de aplicarlo, con el porqué. **Sin commit ni push sin "sube"**                                                                          | §6, "Forma de trabajo"                                                                                                                                                                             |
| D8  | Todo el trabajo va en la rama **`feature/academy-contenido-produccion`**, creada desde `main`. **Nunca merge ni push a `main`**; al final se abre un Pull Request | §6, "Paso previo: la rama"                                                                                                                                                                         |

---

## 0.1 Paso previo: la rama (antes de cualquier cambio)

**Estado actual** (lo revisé con `git status`, que solo lee):

- Estás en `main`, sincronizado con `origin/main` según la última copia local (`c3a5636`).
- Hay **un cambio sin guardar: la carpeta `docs/` sin seguimiento**. Contiene `docs/plan-academy.md`, el plan anterior del 2026-12-01, que nunca se subió.

**⚠️ Antes de continuar necesito que decidas qué hacer con `docs/`.** Mi recomendación es la **A**:

- **A. Llevarla a la rama nueva y subirla en el primer commit de la Etapa 0**, junto con este plan como `docs/plan-contenido-produccion.md`. Así el historial del proyecto guarda por qué se hizo cada cosa y el PR final la incluye para revisión. Ojo: el repo es público y esos documentos no tienen datos personales; lo verifico antes del commit.
- B. Dejarla fuera del repo (sin seguimiento) y no subirla nunca.

**Pasos, una vez decidido:**

1. `git pull` en `main` para confirmar que no hay nada nuevo en GitHub.
2. `git switch -c feature/academy-contenido-produccion`.
3. Seguir con la Etapa 0 en esa rama.

**Reglas de la rama:**

- Un commit al cerrar cada etapa, **solo con tu "sube"**, con un mensaje claro de lo que incluye. Por ejemplo: _"Etapa 0: contenido de Odoo separado por módulo, tablas de estados/comparativas, imágenes 1x/2x y capturador con guard y enmascarado"_.
- Push **de la rama** (`git push -u origin feature/academy-contenido-produccion`) solo con tu "sube", como respaldo.
- **Nunca** merge ni push a `main`. Al terminar todas las etapas se abre el PR hacia `main` para revisarlo.
- Nota: el deploy a GitHub Pages solo corre en push a `main`, así que el sitio público **no cambia** mientras trabajemos en la rama. Si quieres ver los avances, yo los reviso en local (`npm start`).

---

## 1. Inventario del Academy

Todo el contenido está en `src/app/features/products/data/products.service.ts` (2 609 líneas). El modelo está en `src/app/shared/models/product.model.ts`.

| Manual (slug)                            | Qué tiene hoy                                                                                                         | Capturas                                           | Estado del contenido                                                                                                                                                                                                                           | Acción                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `odoo-tiempo-personal`                   | 9 secciones funcionales, 5 técnicas, 2 roles (empleado y encargado), 2 guías                                          | 10 JPG locales, sin marcadores                     | ❌ **Incorrecto**: habla de asignaciones, planes de acumulación y 7 tipos, y no menciona periodos, System, permisos de ley ni el flujo de incapacidades                                                                                        | **Reescribir (piloto)**                                                     |
| `odoo-empleados` (incluye **Contratos**) | 9 funcionales, 6 técnicas, 3 roles; Contratos es 1 solo paso                                                          | 13 JPG locales, sin marcadores; 2 pasos sin imagen | ⚠️ Desactualizado. Falta la ficha rediseñada (pestañas nuevas), las reglas de contrato (uno a la vez, indeterminado, vencimiento), los documentos generados, Drive y los datos sincronizados con System. La jerarquía está al revés (ver §2.2) | **Reescribir**, con Contratos como bloque grande                            |
| `odoo-reclutamiento`                     | 6 funcionales, 7 técnicas, 5 roles, 2 guías. Es el único con `summary`, `fields`, `callouts` y marcadores             | 14 JPG locales                                     | ⚠️ Bastante bien de estructura; faltan proyecto, documentos (23), bloqueos por tiempo en etapa, conversión a empleado y el rol "convertir contratados"                                                                                         | **Actualizar**                                                              |
| Dashboard                                | No existe como manual. Hay pasos sueltos en Reclutamiento, Asistencia y Empleados (en este último marcado "no cargó") | 2 JPG                                              | ❌ Falta                                                                                                                                                                                                                                       | **Crear** como sección destacada dentro de cada módulo (ver §7, pregunta 1) |
| `odoo-asistencia`                        | 7 funcionales, 6 técnicas, 2 roles                                                                                    | 9 JPG                                              | ⚠️ No es prioridad del cliente                                                                                                                                                                                                                 | **Actualizar al final**                                                     |

Datos útiles del inventario:

- **Capturas:** hay 45 JPG (2.7 MB) en dos tamaños, 1519×784 y 1568×764. Todas son locales y hay que reemplazarlas.
- **Plantilla de lectura fácil:** el modelo ya soporta `summary`, `callouts` (tip, warning, example), `fields` (con `required`), `businessRules` y `screenshots` con `markers` (x/y en %). No hace falta rediseñar.
- **Anclas:** las secciones no tienen `id`; el ancla sale del título. Si renombras un título, cambian el ancla y la clave del progreso de lectura. Es aceptable porque es contenido nuevo.
- **Glosario** (`shared/content/glossary.ts`): tiene 12 términos. Faltan Periodo de vacaciones, Adelanto, Aprobador de ausencias, Permiso de ley, Incapacidad, Folio IMSS, System, Formato firmado, Contrato indeterminado, Addendum, Finiquito y LFT.

---

## 2. Hallazgos de Odoo

### 2.1 Tiempo personal (caso prioritario)

**Tipos de ausencia activos en producción ✅**

| Tipo                                             | Aprobación                           | Unidad | ¿Descuenta saldo?                         | Goce de sueldo | Notas                                                                                           |
| ------------------------------------------------ | ------------------------------------ | ------ | ----------------------------------------- | -------------- | ----------------------------------------------------------------------------------------------- |
| **Vacaciones** (id 9, `is_vacation`)             | Jefe y RH (`both`)                   | Día    | **Sí**, de los periodos por antigüedad 🧩 | Sí             | `support_document` activo, pero el formato firmado **no es obligatorio** 🧩                     |
| Paternidad                                       | Jefe y RH                            | Día    | No                                        | Sí             | De ley. LFT art. 132 fr. XXVII Bis. **Máximo 5 días**                                           |
| Lactancia                                        | Jefe y RH                            | Hora   | No                                        | Sí             | De ley. LFT art. 170 fr. IV                                                                     |
| Voto, jurado o censo                             | Jefe y RH                            | Hora   | No                                        | Sí             | De ley. LFT art. 132 fr. IX                                                                     |
| Fallecimiento de familiar                        | Jefe y RH                            | Día    | No                                        | Sí             | De la empresa, sin máximo                                                                       |
| Matrimonio                                       | Jefe y RH                            | Día    | No                                        | Sí             | De la empresa, sin máximo                                                                       |
| Intercambio de tiempo                            | Jefe y RH                            | Hora   | Bolsa de "tiempo por tiempo" 🧩           | Sí             | `permit_kind = exchange`                                                                        |
| **Incapacidad**                                  | **Sin validación** (se aprueba sola) | Día    | No                                        | No (`unpaid`)  | La crea automáticamente el registro de incapacidad 🧩                                           |
| Paid Time Off (código PCGS)                      | Jefe y RH                            | Día    | No                                        | Sí             | ❓ Nombre en inglés; ¿qué es y quién lo usa?                                                    |
| Unpaid                                           | Jefe y RH                            | Día    | No                                        | No             | ❓ Nombre en inglés; ¿equivale a "Permiso sin goce"?                                            |
| "Vacaciones" (id 18, Tiempo por Tiempo heredado) | Solo RH                              | Día    | —                                         | —              | ❓ **Dos tipos se llaman "Vacaciones"**, lo que confunde al usuario. ¿Se archiva o se renombra? |

Además ✅:

- `employee_requests = no` y `requires_allocation = no` en todos los tipos.
- Archivados: Sick Time Off y Compensatory Days.

**Saldos y "asignaciones" ✅🧩**

- ✅ `hr.leave.allocation` tiene **0 registros** y `hr.leave.accrual.plan` tiene **0**. El menú "Gestión → Asignaciones" ya no existe en producción.
- ✅ El saldo vive en modelos propios: `hr.vacation.period` (1 913 periodos) y `hr.vacation.allocation` (reparto de cada solicitud entre periodos).
- 🧩 **RH no captura saldos a mano.** Se calculan solos:
  - **Tabla LFT del aniversario**: antes de 2023 son 6/8/10/12 días; desde 2023, 12/14/16/18/20 días; luego +2 cada 5 años.
  - **Vencimiento**: los días vencen 18 meses después del aniversario.
  - **Año en curso**: da días proporcionales, redondeados hacia abajo.
  - **Adelantos**: se permite pedir días adelantados ("préstamo").
  - **Becarios**: no generan vacaciones.
- 🧩 Lo único que RH puede mover:
  - la fecha de ingreso o "Vacaciones desde";
  - el historial de puestos;
  - el botón **"Recalcular periodos"** (pestaña Vacaciones de la ficha).
  - Además hay un cron diario, "Vacaciones: actualizar periodos".
- ❓ Con lo anterior, el punto 1 que pediste ("RH registra o asigna vacaciones") se documenta como **"RH revisa y recalcula saldos"**, no como "asigna". Hay que confirmarlo con RH.

**Flujo de una solicitud de vacaciones o permiso 🧩** (las etiquetas salen del código)

```
Borrador → "Por aprobar jefe" (confirm) → "Por aprobar RH" (validate1) → "Aprobada" (validate)
                     └── Rechazada (refuse)            └── Rechazada        └── Cancelada (cancel)
```

- **Paso 1:** aprueba solo el **aprobador de ausencias** del empleado (`leave_manager_id`), no cualquier jefe. Si otra persona lo intenta, ve: _"No le toca aprobar o rechazar esta solicitud en este paso."_
- **Paso 2:** aprueba cualquier usuario con rol de RH en Tiempo personal.
- **Sin aprobador asignado:** RH hace los dos pasos.
- **Correos propios** (no son los de Odoo):
  - Al aprobador: "{Nombre} pide N días de vacaciones".
  - A RH: "… (ya la aprobó su jefe)". Se envía a los responsables del tipo o, si no hay, a RH de "Talento Humano".
  - Al empleado: "¡Tus vacaciones están aprobadas!" o "no fue aprobada".
  - El correo trae los botones "✓ Revisar y aprobar" y "Rechazar", y el recordatorio de entregar el formato firmado.
- **Validaciones del sistema** (mensajes exactos para el manual):
  - Tope de días: "… puede pedir hasta N días más…".
  - "No hay periodo de vacaciones para descontar N días."
  - "Se empalma con {tipo} del …".
  - "Elija un tipo de permiso."
  - Paternidad: "El permiso de … es de máximo 5 días…".
- **Formato firmado:** el empleado imprime el formato, lo firma, el jefe aprueba, RH valida y **RH sube el formato firmado**. Es recomendado pero no obligatorio.
- **Solicitudes que vienen de System** (cron cada 15 min): ✅ existe el modelo de sincronización y el menú "Configuración → Incidencias de System" (solo administradores).
  - 🧩 Llegan en silencio (sin correos) y en Odoo **no se pueden aprobar, rechazar, editar ni cancelar**; solo comentar o adjuntar.
  - ✅ **Resuelto (D2):** hoy se pide en los dos sistemas, pero Odoo es el oficial. System solo se documenta como transición.

**Incapacidades ✅🧩**

- ✅ Modelo `hr.incapacity` (263 registros).
  - Obligatorios: Empleado, Tipo de incapacidad, Fecha de inicio y Fecha de fin.
  - Opcionales: Folio IMSS, Certificado (PDF), Fecha del incidente y Observaciones.
  - Estados: Borrador → **Por validar** → **Validada** o **Rechazada** (con "Motivo del rechazo").
- ✅ Tipos: Enfermedad General (EG), Accidente de Trabajo (AT), Enfermedad Laboral (EL), Maternidad (MAT) y Riesgo de Trabajo (RT, solo para lo que viene de System).
- 🧩 **Quién la registra:**
  - El empleado, su jefe o RH pueden registrarla.
  - Si la registra RH, nace "Validada"; si no, nace "Por validar".
- 🧩 Al guardarla se crea sola una ausencia tipo "Incapacidad", ya aprobada. Si RH la rechaza, esa ausencia se cancela.
- 🧩 Si se empalma con vacaciones o permisos, el sistema la bloquea.
- 🧩 Las incapacidades **no envían correos**.
- 🧩 **No tienen menú propio.** Se ven en la pestaña "Incapacidades" de la ficha y se registran desde "Nueva solicitud → Incapacidad".
- ❓ El folio IMSS y el PDF son opcionales en el sistema. ¿RH los exige en la práctica?

**Pantallas por rol 🧩 (menús ✅)**

- **Empleado:**
  - "Tiempo personal → Mi tiempo → **Mi tiempo personal**", con tarjetas propias y el botón **"Nueva solicitud"**, que pregunta Vacaciones, Permiso o Incapacidad.
  - Pestañas Vacaciones (Resumen / Periodos / Calendario / Solicitudes), Permisos e Incapacidades de su ficha.
  - Versión móvil (HRE-226..231).
- **Jefe o aprobador** (roles Gerencia de área y Calidad ✅):
  - "**Información general**" (calendario), filtrado a "Mi equipo".
  - Actividad y correo para aprobar.
- **RH** (Auxiliar de Gestión de Talento, Coordinación y Gerencia de Talento ✅):
  - "Gestión → Tiempo personal" (todas las solicitudes).
  - "Reportes" (por empleado y por tipo).
  - "Configuración" (tipos, días festivos, días obligatorios, incidencias de System).
- ❓ "Reportes → Balance" y "Configuración → Planes de acumulación" siguen visibles ✅, pero dependen de asignaciones, que no se usan.
  - Se documentan **como están** (D5): con su captura real (probablemente vacía) y una nota, _"Hoy este menú no muestra información porque el saldo se calcula por periodos; pendiente por validar con el equipo"_.

**Roles reales de producción ✅** (categoría "User roles", `base_user_role`)

| Rol                                                      | Tiempo personal                                              | Incapacidades    |
| -------------------------------------------------------- | ------------------------------------------------------------ | ---------------- |
| Empleado / TI – Soporte funcional / Registrar Asistencia | Lo propio                                                    | Lo propio        |
| Gerencia de área / Calidad                               | "Time Off Responsible": aprueba el paso 1 si es el aprobador | Su equipo        |
| RH – Auxiliar de Gestión de Talento                      | Administrador                                                | Usuario (valida) |
| RH – Coordinación y Gerencia de Talento                  | Administrador                                                | Manager          |
| Dirección / Calidad – Auditores / TI – Desarrollo        | Administrador                                                | Manager          |
| RH – Atracción de Talento                                | —                                                            | ⚠️ ver Riesgos   |

### 2.2 Empleados y Contratos 🧩 (rol en producción ✅)

**Ficha del empleado**

- Encabezado:
  - Menú "Generar documento": Carta Patronal, Convenio de Salida, Oficio de Remisión y Contrato.
  - Botones "Dar de baja" y "Dar de alta".
  - Tarjetas "Datos del empleado" y "Puesto y organización".
- Pestañas: Información Laboral, Información Personal, Vacaciones, Permisos, Incapacidades, Actas Administrativas, Cursos, Asistencia y Ajustes.
- **Jerarquía real:** Dirección → **Área → Departamento** → Puesto. El Academy dice Departamento → Área. ❓ Hay que confirmar cómo se ve en pantalla.
- Obligatorios:
  - "Estado Civil".
  - "CLABE", si hay banco.
  - "Fecha de nacimiento", cuando hay enlace con System.
  - "Apellido Paterno", al convertir un postulante.
  - ❓ Faltan los obligatorios de la vista; se confirman al capturar.
- Datos sensibles: solo los ve el dueño o RH (HRE-162).
- Rol "Empleados: solo consulta" ✅: ve el listado y la información laboral y personal; no ve contratos.

**Contratos**

- Estados: Nuevo / En proceso / Vencido / Cancelado.
- Duraciones: 30, 60, 90 o 180 días, 1 año, 2 años, Indefinido o Personalizado.
- Nombres automáticos: "Contrato Inicial", "Contrato N" y "Contrato Final" (indeterminado).
- **Solo un contrato a la vez:** para hacer otro hay que cancelar el actual.
- Un contrato indefinido nunca vence.
- Avisos en el formulario:
  - "vence pronto", con 15 días o menos;
  - "ya venció".
- Cron diario que avisa a "Gestión de Talento".
- Pestañas: Contrato firmado, Convenio de salida y Comprobantes de finiquito.
- Botones: Addendum (Word), Generar Contrato y Cancelar Contrato.
- Obligatorios del núcleo de Odoo: nombre, empleado, fecha de inicio y salario.
- ❓ Los contratos que llegan de System (HRE-251..259) solo están en `origin/main`; hay que confirmar cómo se ven en producción.

### 2.3 Reclutamiento 🧩 (grupos ✅)

**Requisición**

- Estados: Borrador → Aprobación Dirección → Aprobación Final → Aprobada / Rechazada.
- Asistente de 3 pasos.
- El folio se asigna al enviar.
- Rechazar exige motivo.

**Etapas del postulante**

- Primer contacto → Entrevista → Pruebas psicométricas → Prueba de Manejo → Examen Médico → Contratado.
- Hay bloqueo automático tras 24 h (o 48 h en manejo) en la misma etapa.

**Documentos y pruebas**

- Checklist de 23 documentos, que muestra "N de M entregados" y permite "Descargar expediente (PDF)".
- Pestañas "Prueba de Manejo" e "Historia Clínica General", que solo aparecen en su etapa.

**Roles y permisos**

- Grupos ✅: Auxiliar, Instructor, Supervisor de manejo, Doctor y "Encargado: candidatos propios".
- Rol nuevo ✅: "Reclutamiento: consultar y **convertir contratados en empleados**".

### 2.4 Dashboard 🧩

Hay **tres** tableros propios:

| Tablero                    | Menú                      | Quién lo ve                      | Qué muestra                                                                                                           |
| -------------------------- | ------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **Tablero de Empleados**   | Empleados → Dashboard     | Quien tiene la app Empleados     | Plantilla activa, altas y bajas del mes, contratos por vencer y vencidos, cumpleaños, "Requiere atención" y tendencia |
| Dashboard de Reclutamiento | Reclutamiento → Dashboard | Quien tiene la app Reclutamiento | Indicadores de reclutamiento                                                                                          |
| Tablero de Asistencias     | Asistencias → Dashboard   | Solo encargados de asistencia    | Indicadores de asistencia                                                                                             |

Además:

- ✅ Existe el menú genérico "Dashboards" de Odoo y un grupo "Dashboard / Admin" que no está en el código; probablemente se creó a mano.
- ❓ ¿Cuál pidió el cliente? Mi apuesta es el **Tablero de Empleados**, porque concentra Contratos y Empleados, que son sus prioridades.

---

## 3. Estructura de los manuales

**Patrón común**, el mismo para todos los manuales y basado en la plantilla que ya soporta la UI:

- Cada paso lleva:
  - `summary` ("En pocas palabras");
  - pasos numerados en `description`;
  - `fields` (Campo | Qué poner | Obligatorio);
  - `callouts`: un `example` con persona ficticia, un `tip` y un `warning` con el error más común y su mensaje exacto;
  - `businessRules`;
  - 1 a 3 capturas con `markers` numerados que coinciden con los pasos.
- **Dos piezas nuevas pequeñas** (ver §6, Etapa 0). Las pido porque tú pediste "qué pasa en cada estado" y "diferencias entre tipos", y hoy solo se pueden escribir como texto corrido:
  - **Tabla de estados:** Estado | Qué significa | Quién actúa | Qué sigue | Qué ve el empleado.
  - **Tabla comparativa** genérica (por ejemplo, tipos de ausencia).

### 3.1 Piloto: Tiempo personal (reescritura)

**Documentación funcional**

1. ¿Qué es Tiempo personal? Vacaciones, permisos e incapacidades en un solo lugar.
2. Roles y qué ve cada uno: Empleado, Aprobador de ausencias (jefe) y RH, con una matriz de capacidades.
3. **Tipos de ausencia y sus diferencias** (tabla comparativa de §2.1): aprobación, unidad, si descuenta saldo, goce de sueldo, documento, máximo y fundamento legal.
   - Se incluyen **los 11 tipos activos, tal como se llaman en producción**, incluidos "Paid Time Off", "Unpaid" y los dos "Vacaciones" (D5).
   - Lo que no se sabe para qué se usa se muestra como _"Pendiente por validar con RH"_, sin inventarle un uso.
4. **Cómo se calculan tus vacaciones**: tabla LFT antes y después de 2023, periodos, vencimiento a 18 meses, proporcional, adelantos y becarios. Con un ejemplo ficticio, "Ana López, ingresó el 15/03/2022…".
5. **Ciclo de vida de una solicitud** (tabla de estados más un diagrama de flujo).
6. Notificaciones: qué correo llega, a quién y cuándo.
7. Incapacidades: tipos, registro, validación de RH y efecto en el calendario.
8. **Transición: solicitudes que vienen de System** (corta, máximo 1 captura). Cubre cómo reconocerlas (referencia de System, botones bloqueados) y qué hacer: aprobarlas o cambiarlas en System mientras siga activo. Va en su propia constante (`SYSTEM_TRANSITION_SECTION`) y en una entrada de la lista de secciones, así que quitarla es borrar una línea.
   - Las demás menciones a System (por ejemplo, en R9 "Incidencias de System") llevan la etiqueta "Transición" para encontrarlas fácil.
9. Preguntas frecuentes, por ejemplo: "¿Por qué no puedo pedir más días?", "¿Puedo pedir días adelantados?", "No me deja aprobar".

**Documentación técnica** (corta)

- Modelos `hr.vacation.period` y `hr.vacation.allocation`, campos propios de `hr.leave.type`, crons, sincronización con System y seguridad por rol.

**Manual por rol**

- **Empleado**
  - E1 Entrar a Mi tiempo personal
  - E2 Revisar mi saldo y mis periodos
  - E3 Solicitar vacaciones
  - E4 Solicitar un permiso
  - E5 Registrar una incapacidad
  - E6 Imprimir y entregar el formato
  - E7 Seguir el estado de mi solicitud y cancelarla
  - E8 Desde el celular
- **Aprobador de ausencias (jefe)**
  - J1 Me llegó una solicitud (correo y actividad)
  - J2 Aprobar o rechazar (paso 1)
  - J3 Ver el calendario de mi equipo
  - J4 Revisar las incapacidades de mi equipo
- **RH**
  - R1 Bandeja "Por aprobar RH"
  - R2 Validar o rechazar (paso 2)
  - R3 Subir el formato firmado
  - R4 Revisar y recalcular los periodos de un empleado (lo que sustituye a "asignar vacaciones")
  - R5 Validar o rechazar incapacidades
  - R6 Calendario general y reportes
  - R7 Configurar tipos de ausencia y permisos de ley (solo administrador)
  - R8 Días festivos y días obligatorios
  - R9 Incidencias de System

**Guías paso a paso** (chips en Populares): "Pedir vacaciones", "Aprobar una solicitud", "Registrar una incapacidad" y "Revisar el saldo de vacaciones de un empleado".

### 3.2 Empleados con Contratos (reescritura)

**Funcional**

- Qué es.
- Roles.
- Organización (Dirección → Área → Departamento → Puesto, ❓).
- La ficha, pestaña por pestaña.
- Datos sensibles y quién los ve.
- **Contratos** (bloque grande): tipos y duraciones, nombres automáticos, uno a la vez, vencimientos y avisos, indefinido, addendum, cancelación, convenio de salida y finiquito.
- Documentos que se generan.
- Alta, cambio de puesto y baja.
- Actas administrativas.
- Expediente en Drive. ❓ Solo si ya está activo en producción.

**Roles**

- Encargado de RRHH:
  - Listado y filtros
  - Crear empleado
  - Cada pestaña
  - **C1 Crear contrato**
  - **C2 Elegir duración**
  - **C3 Contrato por vencer o vencido**
  - **C4 Addendum**
  - **C5 Cancelar y renovar**
  - **C6 Subir el firmado, el convenio y el finiquito**
  - Actas
  - Baja
  - Documentos
- Empleado (autoservicio).
- Jefe directo.
- Solo consulta.

**Tablero de Empleados** como sección destacada con capturas y marcadores.

### 3.3 Reclutamiento (actualización)

- Se conserva la estructura.
- Se agregan proyecto, checklist de 23 documentos, bloqueo por tiempo en etapa, conversión a empleado y el rol "convertir contratados".
- El Dashboard de Reclutamiento pasa a sección destacada.
- Se rehacen todas las capturas.

### 3.4 Asistencia (al final)

- Rehacer capturas y verificar los cambios de la versión 2.20.

---

## 4. Lista de capturas

**Convención de nombres:**

```
public/products/odoo/<modulo>/<rol>/<NN>-<accion>[-<detalle>].webp     (1x, 1440 px)
public/products/odoo/<modulo>/<rol>/<NN>-<accion>[-<detalle>]@2x.webp  (2x, 2880 px)
```

- `<modulo>`: `tiempo-personal`, `empleados`, `contratos` (subcarpeta dentro de empleados), `reclutamiento`, `asistencia`.
- `<rol>`: `empleado`, `jefe`, `rh`, `admin`.
- `<NN>`: el número de paso del manual.
- Todo en minúsculas, sin acentos, con guiones.
- Por qué con módulo en la ruta: hoy "empleado" se repite en 3 carpetas distintas (`empleado`, `empleado-tiempo`, `empleado-asistencia`). Con el módulo delante se ordenan solas y no chocan.

**Calidad recomendada:**

- **Viewport** 1440×900, zoom 100 %, `deviceScaleFactor: 2`, tema claro, idioma español (México).
- **Maestro** en PNG 2880×1800. Se guarda **fuera del repo**, en una carpeta privada del equipo.
- **Publicación** en **WebP**, en dos variantes: 1440 px (≈ 60–120 KB) y 2880 px (≈ 150–300 KB), de calidad 82.
- **Recortes:** los diálogos y detalles se recortan al área útil (`clip`), sin pantalla completa.
- **Por qué WebP con 1x y 2x:**
  - Pesa unas 3 veces menos que PNG, con texto igual de nítido.
  - La columna del Academy llega a 1152 px, así que en pantallas retina hace falta el 2x.
  - Con `ngSrcset` el navegador baja solo la que necesita.
- **Presupuesto:** ≤ 120 KB (1x) y ≤ 300 KB (2x) por imagen, revisado por script. Cálculo: ~120 capturas × ~100 KB efectivos ≈ 12 MB en el repo. Las imágenes se cargan diferidas (lazy), así que el usuario solo descarga lo que mira.
- **Móvil:** viewport 390×844 a 3x, solo para E8.

**Piloto Tiempo personal**: lista completa (✱ = la captura muestra datos de personas y lleva enmascarado).

| Archivo                                                 | Paso | Rol      | Pantalla                                                       | Zona a resaltar (markers)                                              |
| ------------------------------------------------------- | ---- | -------- | -------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `tiempo-personal/empleado/01-mi-tiempo-personal.webp` ✱ | E1   | Empleado | Mi tiempo personal (tarjetas)                                  | ① botón "Nueva solicitud" ② tarjeta con estado ③ filtros               |
| `…/empleado/02-ficha-vacaciones-resumen.webp` ✱         | E2   | Empleado | Ficha → pestaña Vacaciones → Resumen                           | ① días disponibles ② próximas vacaciones ③ días por vencer             |
| `…/empleado/02b-ficha-vacaciones-periodos.webp` ✱       | E2   | Empleado | Pestaña Vacaciones → Periodos                                  | ① periodo (año) ② días ganados, tomados y saldo ③ fecha de vencimiento |
| `…/empleado/03-nueva-solicitud-elegir-tipo.webp`        | E3   | Empleado | Diálogo Vacaciones / Permiso / Incapacidad                     | ① ② ③ las tres opciones                                                |
| `…/empleado/03b-solicitar-vacaciones.webp` ✱            | E3   | Empleado | "Solicitar vacaciones" lleno, **sin enviar**                   | ① fechas ② días calculados ③ aviso de adelantados ④ "Enviar solicitud" |
| `…/empleado/03c-vacaciones-excede-maximo.webp` ✱        | E3   | Empleado | El mismo diálogo con "Pides más de lo permitido"               | ① mensaje ② botón deshabilitado                                        |
| `…/empleado/04-solicitar-permiso.webp` ✱                | E4   | Empleado | "Solicitar permiso"                                            | ① tipo de permiso ② fundamento legal y máximo ③ fechas u horas         |
| `…/empleado/05-registrar-incapacidad.webp` ✱            | E5   | Empleado | Diálogo de incapacidad                                         | ① tipo ② fechas ③ folio IMSS ④ certificado PDF                         |
| `…/empleado/06-imprimir-formato.webp` ✱                 | E6   | Empleado | Vista previa del formato imprimible                            | ① datos ② firmas                                                       |
| `…/empleado/07-mis-solicitudes-estados.webp` ✱          | E7   | Empleado | Lista o tarjetas con varios estados                            | ① "Por aprobar jefe" ② "Por aprobar RH" ③ "Aprobada" ④ "Rechazada"     |
| `…/empleado/08-movil-nueva-solicitud.webp` ✱            | E8   | Empleado | Móvil, 390 px                                                  | ① botón ② formulario                                                   |
| `…/jefe/01-correo-solicitud.webp` ✱                     | J1   | Jefe     | Correo "{Nombre} pide N días"                                  | ① "✓ Revisar y aprobar" ② "Rechazar" — ❓ ver §5                       |
| `…/jefe/01b-actividad-por-aprobar.webp` ✱               | J1   | Jefe     | Actividad pendiente (campana o chatter)                        | ① actividad                                                            |
| `…/jefe/02-aprobar-rechazar.webp` ✱                     | J2   | Jefe     | Solicitud en "Por aprobar jefe"                                | ① Aprobar ② Rechazar ③ estado                                          |
| `…/jefe/02b-rechazo-motivo.webp` ✱                      | J2   | Jefe     | Confirmar rechazo con motivo                                   | ① motivo ② "Confirmar rechazo"                                         |
| `…/jefe/03-calendario-mi-equipo.webp` ✱                 | J3   | Jefe     | Información general, filtro "Mi equipo"                        | ① filtro ② ausencia en el calendario ③ leyenda de colores              |
| `…/jefe/04-incapacidades-equipo.webp` ✱                 | J4   | Jefe     | Pestaña Incapacidades de un integrante del equipo              | ① estado ② fechas                                                      |
| `…/rh/01-bandeja-por-aprobar-rh.webp` ✱                 | R1   | RH       | Gestión → Tiempo personal, filtro "Por aprobar RH"             | ① filtro ② columna de estado                                           |
| `…/rh/02-validar-paso-rh.webp` ✱                        | R2   | RH       | Solicitud en "Por aprobar RH"                                  | ① Aprobar ② "ya la aprobó su jefe"                                     |
| `…/rh/03-subir-formato-firmado.webp` ✱                  | R3   | RH       | "Subir firmado" / "✓ Cargado"                                  | ① botón ② indicador                                                    |
| `…/rh/04-periodos-recalcular.webp` ✱                    | R4   | RH       | Vacaciones → Periodos de un empleado                           | ① "Recalcular periodos" ② vencimiento ③ fecha de ingreso               |
| `…/rh/05-validar-incapacidad.webp` ✱                    | R5   | RH       | Incapacidad "Por validar"                                      | ① Validar ② Rechazar ③ certificado                                     |
| `…/rh/06-calendario-general.webp` ✱                     | R6   | RH       | Información general (toda la empresa)                          | ① filtros ② colores por tipo                                           |
| `…/rh/06b-reporte-por-empleado.webp` ✱                  | R6   | RH       | Reportes → Por empleado                                        | ① agrupación ② total                                                   |
| `…/rh/06c-reporte-balance.webp` ✱                       | R6   | RH       | Reportes → Balance, tal como se ve hoy (D5)                    | ① zona vacía o dato que muestre                                        |
| `…/admin/07-tipos-de-ausencia.webp`                     | R7   | Admin    | Configuración → Tipos (lista)                                  | ① tipo ② aprobación                                                    |
| `…/admin/07b-tipo-permiso-de-ley.webp`                  | R7   | Admin    | Formulario de "Paternidad"                                     | ① clase de permiso ② origen "De ley" ③ fundamento ④ máximo de días     |
| `…/admin/07c-planes-de-acumulacion.webp`                | R7   | Admin    | Configuración → Planes de acumulación, tal como se ve hoy (D5) | ① lista                                                                |
| `…/admin/08-dias-festivos.webp`                         | R8   | Admin    | Días festivos                                                  | ① día                                                                  |
| `…/admin/09-incidencias-system.webp` ✱                  | R9   | Admin    | Incidencias de System                                          | ① incidencia ② "resuelta"                                              |
| `…/rh/10-solicitud-de-system-solo-lectura.webp` ✱       | §8   | RH       | Solicitud que viene de System                                  | ① referencia de System ② botones bloqueados                            |

Son unas 31 capturas. La columna "Rol" indica **de qué rol es el paso**, no con qué usuario se toma: todas se toman con tu usuario (D3). La §5.3 dice cuáles no salen fieles así.

**Los demás módulos** siguen el mismo esquema. Se detallan al empezar cada etapa con la misma tabla. Estimado:

- Empleados con Contratos: ~30 (el Tablero de Empleados lleva 3 con marcadores).
- Reclutamiento: ~25.
- Asistencia: ~12.

---

## 5. Cómo se toman las capturas (decidido: Playwright con tu sesión)

### 5.1 Flujo de una corrida

1. **Abrir el navegador.** Corro `node scripts/capture/capture.mjs --only <id>`, que abre un Chromium **visible** (1440×900 a 2x, `es-MX`, tema claro de Odoo).
2. **Iniciar sesión.** **Tú inicias sesión** en esa ventana. Yo no veo ni guardo la contraseña.
3. **Guardar la sesión fuera del repo.** La sesión se guarda en `storageState` dentro de mi scratchpad, **fuera del repo**, y se borra al terminar con `--logout`. Además, `.gitignore` bloquea `scripts/capture/.auth/` y `*.storage.json` por si acaso.
4. **Activar el guard.** Se activa **antes de la primera navegación**.
5. **Navegar y preparar la pantalla.** El script navega por URL o menú. Solo abre diálogos y escribe en campos para disparar cálculos (`onchange`). **Nunca pulsa** Guardar, Enviar, Aprobar, Rechazar, Validar ni Subir.
6. **Enmascarar y verificar.** Se aplica el enmascarado (5.2) y después la verificación de palabras prohibidas. Si queda algo, **la captura se aborta** y no se guarda.
7. **Guardar el maestro.** El PNG 2880×1800 va a una carpeta **fuera del repo** (propongo `C:\Users\ASUS\Documents\estevez-academy-capturas\maestros\`; tú decides la ruta final).
8. **Publicar.** El WebP 1x y 2x va a `public/products/odoo/...`.
9. **Revisar contigo.** Te muestro cada imagen y solo pasa al commit si la apruebas una por una.

**Guard de escrituras** (`scripts/capture/guard.mjs`, obligatorio y sin interruptor para apagarlo):

- Intercepta todas las peticiones `/web/dataset/call_kw/*`, `/web/dataset/call_button` y `/json/*`.
- Usa una **lista blanca** de métodos de solo lectura: `web_search_read`, `web_read`, `read`, `search_read`, `search_count`, `name_search`, `web_name_search`, `get_views`, `onchange`, `read_group`, `web_read_group`, `fields_get`, `default_get`, `has_group`, más los métodos de lectura propios de los paneles (por ejemplo, la vista previa de la solicitud). Estos últimos se identifican en el código **antes** de la corrida y te los muestro uno por uno.
- **Todo lo demás se aborta**: `create`, `write`, `unlink`, `web_save`, `action_*`, `button_*`, `call_button`, `message_post`, uploads, etc. Cada bloqueo se registra en `capture-log.txt` (fuera del repo) y la corrida se detiene.
- **Prueba del guard:** antes de la primera captura real, el script pide un `write` falso **sin ids** y comprueba que el guard lo corta antes de que salga de tu máquina, de modo que Odoo nunca lo recibe. Si no lo corta, no sigue.

### 5.2 Protección de datos personales (D1)

**Cuatro barreras**; cualquiera que falle detiene la captura.

1. **Enmascarado por estructura** (`mask.mjs`). No depende de saber nombres: actúa por **tipo de campo** en el DOM de Odoo.
   - **Texto en campos:**
     - Campos con nombre de persona (`employee_id`, `user_id`, `parent_id`, `leave_manager_id`, `partner_id`, chatter, avatares con nombre, etc.) → nombres ficticios fijos de una tabla.
     - Campos sensibles (`rfc`, `curp`, `nss`, `clabe`, `account_number`, `private_*`, `wage`, `imss_folio`, `birthday`, `spouse_name`, etc.) → valores ficticios con formato válido.
   - **Fotos y avatares** → silueta genérica.
   - **Calendario, kanban, listas y chatter:** se sustituyen también las etiquetas de eventos, las tarjetas, las filas y los autores de mensajes.
   - **Coherencia:** el mismo nombre real recibe siempre el mismo nombre ficticio dentro de una captura, para que la imagen tenga sentido ("Ana López pide 3 días…").
2. **Patrones** (en todo el texto visible): RFC, CURP, NSS, CLABE, correos, teléfonos (+52) y montos con `$`. Se reemplazan o, si no se pueden, se aborta.
3. **Palabras prohibidas**, de dos fuentes:
   - **En memoria:** durante la corrida, el navegador ya con tu sesión lee por RPC de **solo lectura** los nombres, apellidos y correos de empleados y usuarios. La lista vive **solo en memoria**: no se escribe a disco ni me llega a mí.
   - **Archivo local opcional** con palabras que tú quieras agregar, **fuera del repo**.
   - Después de enmascarar, se busca cada palabra en todo el texto del DOM, incluidos `title`, `alt` y `placeholder`. Si aparece una sola, se aborta.
4. **Revisión humana:** te muestro cada imagen antes del commit y solo se sube con tu "sube".

**Lo que el enmascarado no puede tocar** (y por eso no se captura, o se recorta):

- PDFs y visores embebidos (formato imprimible, certificados, contratos generados).
- Imágenes que traen texto dentro.

Esos pasos se marcan "sin captura" o se capturan recortados sin la zona del documento. Por ejemplo, E6 "Imprimir formato" queda como ❓ hasta ver si es HTML (enmascarable) o PDF.

### 5.3 Pantallas de rol: qué se puede capturar con tu usuario

Tu usuario tiene el rol "TI – Desarrollo de software" ✅, que ve y hace todo. Eso permite capturar todo lo de RH y Admin. Las vistas de empleado y jefe salen así:

| Paso                                                          | ¿Se puede con tu usuario?                            | Motivo y propuesta                                                                                                                                                                                                                     |
| ------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E1 Mi tiempo personal, E7 Mis solicitudes                     | ✅ Sí, **si tu usuario tiene un empleado ligado** ❓ | Muestra **tus** solicitudes (enmascaradas). Si no tienes ninguna, sale el estado vacío "Aún no tienes solicitudes", que también sirve. El mismo menú lo ven todos los roles                                                            |
| E2 Pestañas Vacaciones y Periodos de **mi** ficha             | ✅ Si tienes empleado ligado ❓                      | La ficha de otro empleado se ve igual, porque es la misma pestaña                                                                                                                                                                      |
| E3, E4, E5 Diálogos Vacaciones / Permiso / Incapacidad        | ✅ Sí, sin enviar                                    | El guard deja pasar los cálculos y bloquea el envío                                                                                                                                                                                    |
| E3c "Pides más de lo permitido"                               | ✅ Probablemente                                     | Se provoca eligiendo un rango largo, sin enviar                                                                                                                                                                                        |
| E8 Móvil                                                      | ✅ Sí                                                | Es solo un cambio de viewport                                                                                                                                                                                                          |
| **Barra de menús en pantallas de empleado**                   | ⚠️ **No sale fiel**                                  | Tu usuario ve menús que un empleado no tiene (Gestión, Reportes, Configuración). Propuesta: **recortar al área de contenido** en los pasos de empleado y jefe. Si algún paso necesita mostrar el menú, queda en la lista de pendientes |
| J1 Correo al jefe y correo "¡Tus vacaciones están aprobadas!" | ❌ No                                                | Los correos no se ven en Odoo y no se pueden provocar sin enviar una solicitud. **Pendiente:** que alguien comparta un correo real y yo lo enmascaro, o que se tome en el ambiente de Laboratorio                                      |
| J1b Actividad "por aprobar" en la campana                     | ❌ No                                                | Solo le aparece al aprobador asignado                                                                                                                                                                                                  |
| J2 Botones Aprobar o Rechazar como jefe (paso 1)              | ⚠️ Parcial                                           | Puedes abrir una solicitud en "Por aprobar jefe", pero lo que ve el jefe (y el mensaje "No le toca…") depende de ser el aprobador. Hay que confirmar si los botones salen igual                                                        |
| J3 Calendario "Mi equipo" con solo el filtro del jefe         | ⚠️ No fiel                                           | Tú ves a toda la empresa. Se puede aplicar el filtro "Mi equipo", pero tu equipo no representa el de un jefe típico                                                                                                                    |
| J4 Incapacidades de mi equipo                                 | ✅ Equivalente                                       | Es la misma pestaña en la ficha de un integrante                                                                                                                                                                                       |
| R1–R9 RH y Admin                                              | ✅ Sí                                                | Tu rol las incluye                                                                                                                                                                                                                     |

**Lista final "no capturables con mi usuario"**: después de la corrida de prueba y del piloto, te entrego la lista exacta y comprobada. La preliminar es J1, J1b, J2, J3 y, posiblemente, E6.

---

## 6. Etapas de implementación

**Forma de trabajo (D7):**

- Antes de cada archivo nuevo o modificado te muestro **qué cambia y por qué**, en 2 o 3 líneas, y verás el diff en la aprobación de cada edición.
- No hago commit ni push sin tu "sube".

Al cerrar cada etapa corro:

- `npm test`, `npm run build`, `npm run check:images` y `scripts/check-overflow.mjs` con `problems: []`;
- la revisión de consola sin errores;
- la revisión visual en claro y oscuro.

### Etapa 0: Preparación (se ejecuta completa con tu "adelante")

Orden de los cambios:

| #   | Cambio                                                                                                                 | Archivos                                                                                                                                 | Por qué                                                                                                                                                                |
| --- | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.1 | Separar el contenido de cada módulo de Odoo en su propio archivo, **sin cambiar el texto**                             | `src/app/features/products/data/content/odoo-{reclutamiento,empleados,asistencia,tiempo-personal}.ts`; `products.service.ts` los importa | Tiempo personal se reescribe completo y conviene hacerlo en un archivo propio, con diffs pequeños y revisables. La UI no cambia, y los tests lo comprueban             |
| 0.2 | Modelo: `stateTable?`, `compareTable?` y `transitional?` en `EasyReading`/`DocSection`; `src2x?` en `ManualScreenshot` | `src/app/shared/models/product.model.ts`                                                                                                 | Para escribir "qué pasa en cada estado" y "diferencias entre tipos" como tabla y no como párrafo, y para el 2x. Todo es opcional, así que no rompe el contenido actual |
| 0.3 | Componente `doc-table` (estados y comparativas)                                                                        | `src/app/shared/ui/doc-table/doc-table.ts` y su uso en las vistas de docs y manual                                                       | Una sola pieza reutilizable con tokens semánticos y `<table>` accesible. Se diseña con el skill **frontend-design**, respetando el diseño actual                       |
| 0.4 | Imágenes 1x y 2x con `ngSrcset`                                                                                        | `src/app/shared/ui/screenshot-frame/screenshot-frame.ts` (y el visor)                                                                    | Nitidez en retina sin cargar la imagen grande en pantallas normales                                                                                                    |
| 0.5 | Validar capturas más a fondo                                                                                           | `scripts/check-screenshots.mjs`                                                                                                          | Que el ancho y alto declarados coincidan con el archivo, que exista `@2x` y que no se pase el presupuesto (≤ 120 KB en 1x y ≤ 300 KB en 2x)                            |
| 0.6 | Capturador                                                                                                             | `scripts/capture/{capture.mjs, guard.mjs, mask.mjs, shots.mjs, fake-data.mjs}`, `.gitignore`                                             | Lo descrito en §5. `shots.mjs` es la tabla de §4 en código. `fake-data.mjs` solo contiene datos ficticios                                                              |
| 0.7 | Glosario                                                                                                               | `src/app/shared/content/glossary.ts`                                                                                                     | Términos nuevos de §1                                                                                                                                                  |
| 0.8 | Dependencias de desarrollo                                                                                             | `package.json`: `playwright` (o la que ya usa el runner) y `sharp` (PNG → WebP)                                                          | Necesarias para capturar y convertir. Solo son de desarrollo y no afectan el bundle                                                                                    |

Validación de la Etapa 0:

- El sitio se ve **igual que hoy**.
- Los tests y el build pasan.
- El overflow da `problems: []`.

### Corrida de prueba (fin de la Etapa 0, con una sola pantalla)

1. Abro el Chromium visible y tú inicias sesión.
2. Prueba del guard (el `write` falso cortado antes de salir de tu máquina).
3. Captura única: **Tiempo personal → Mi tiempo personal** (`tiempo-personal/empleado/01-mi-tiempo-personal`).
4. **Te muestro:**
   - la imagen enmascarada (1x y 2x, con peso en KB);
   - el registro del guard (peticiones permitidas y bloqueadas);
   - el resultado de la verificación de palabras prohibidas ("0 coincidencias");
   - cualquier ajuste que haga falta.
5. El maestro PNG queda fuera del repo y la sesión se borra.
6. **Me detengo** hasta tu confirmación. No hay commit hasta tu "sube".

### Etapas siguientes (cada una espera tu confirmación)

- **Etapa 1, Piloto Tiempo personal:**
  - Contenido según §3.1.
  - Unas 31 capturas según §4.
  - Lista final de pantallas no capturables.
  - Borrado de las JPG viejas que ya no se usen.
  - Validación: revisión imagen por imagen contigo y lectura de alguien de RH.
  - Los ❓ visibles como "pendiente por validar".
- **Etapa 2, Empleados con Contratos:** según §3.2, con el Tablero de Empleados.
- **Etapa 3, Reclutamiento:** según §3.3.
- **Etapa 4, Asistencia y limpieza:**
  - Borrar `public/products/odoo/manual/`.
  - Actualizar `docs/plan-academy.md` y la sección de Odoo de `CLAUDE.md`.
- **Etapa 5, QA final:** 5 tamaños, claro y oscuro, axe y enlaces.

---

## 7. Riesgos y preguntas para el equipo

**Riesgos**

1. **La API key del MCP tiene permisos de escritura** (está ligada a tu usuario de TI).
   - Mitigación: uso solo `search_records` sobre configuración y nunca `create`, `update`, `delete`, `unlink` ni `analyze_records` (este último manda datos a una IA externa).
   - Recomendación pendiente para TI: una key de solo lectura cuando sea posible.
2. **Las capturas se toman con un usuario administrador** en producción. Un clic equivocado tendría efecto real.
   - Mitigación: el guard por lista blanca, probado antes de cada corrida, y un script que nunca pulsa botones de acción.
3. **Datos personales en un repo y un sitio públicos.** Hay 4 barreras (§5.2), los maestros quedan fuera del repo y nada se sube sin tu "sube".
4. **La versión de producción es más nueva que el código local:** `hr_estevez` 0.11.83 frente a 0.11.80, y asistencia 2.20 frente a 2.19. Si una pantalla no coincide con el código, gana producción.
5. **Posible fallo de permisos** (inferido del código, no probado): "RH – Atracción de Talento" podría validar incapacidades y ver los saldos de todos. Hay que avisar a TI.
6. **Las vistas de jefe** no salen fieles con tu usuario (§5.3).
7. Renombrar secciones reinicia el progreso de lectura guardado. Es aceptable.

**Preguntas que siguen abiertas**

1. **Dashboard:** ¿el cliente se refiere al Tablero de Empleados (mi recomendación), al de Reclutamiento, al de Asistencias o a los tres?
2. ¿Para qué se usan hoy "Paid Time Off" (PCGS), "Unpaid" y el segundo "Vacaciones" (Tiempo por Tiempo)? Se documentan como están (D5).
3. ¿"Reportes → Balance" y "Planes de acumulación" se van a usar, o se ocultarán?
4. ¿Tu usuario tiene un **empleado ligado**? Si no, E1, E2 y E7 salen con el estado vacío o hay que resolverlas de otra forma.
5. **Pantallas de jefe y correos** (J1, J1b, J2, J3): ¿cómo las resolvemos? Opciones: un jefe comparte su pantalla y yo enmascaro, se toman en Laboratorio, o se usa un usuario de pruebas.
6. ¿RH exige en la práctica el folio IMSS y el PDF de la incapacidad? ¿Y el formato firmado de vacaciones?
7. ¿RH asigna días extra en algún caso, o todo sale del cálculo LFT?
8. ¿En pantalla la jerarquía es Dirección → Área → Departamento o Departamento → Área?
9. ¿Ya están activos en producción los contratos, actas e incapacidades que vienen de System (HRE-251..264) y la copia a Drive?
10. ¿TI puede subir la rama con `hr_estevez` 0.11.83?
11. ¿Quién de RH valida cada manual, y cuál es la fecha de entrega?
12. ¿En qué carpeta fuera del repo guardamos los PNG maestros? Mi propuesta está en §5.1, paso 7.

---

## Verificación

- **Etapa 0:** `npm test`, `npm run build`, `npm run check:images` y `check-overflow` en `problems: []`; consola sin errores; el sitio idéntico al actual.
- **Corrida de prueba:**
  - el guard bloquea el `write` de prueba;
  - 0 palabras prohibidas;
  - imagen 1x ≤ 120 KB y 2x ≤ 300 KB;
  - revisión visual tuya.
- **Por cada etapa de contenido:**
  - lo mismo de la Etapa 0, más la revisión de cada imagen contigo;
  - cada afirmación con su fuente (✅ producción, 🧩 código o ❓ pendiente);
  - lectura de alguien de RH.
- **Odoo:** solo `search_records` desde el MCP; en el capturador, el registro del guard sin escrituras permitidas.
