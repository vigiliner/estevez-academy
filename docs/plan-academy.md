# Plan Academy — análisis, conexión MCP Gateway y plan de mejoras

> **Estado (2026-12-04):** la migración de contenido y capturas de producción quedó hecha en la rama `feature/academy-contenido-produccion` (plan en `docs/plan-contenido-produccion.md`): Tiempo personal, Empleados con Contratos, Reclutamiento y Asistencia, con capturas reales enmascaradas. Lo pendiente con RH está en `docs/revision-final-rh.md`. Este documento se conserva como el análisis original.

> Borrador para aprobar. Al aprobarlo, este documento se guarda tal cual como `docs/plan-academy.md` (primer y único archivo que se crea en esta fase).
> Fecha del análisis: 2026-12-01 · rama `main` limpia (último commit `55c3619`).

---

## 1. Resumen

- **El proyecto está en buena forma para crecer sin reescribirlo**: Angular 21 con standalone components + signals, Tailwind 4 con tokens semánticos de tema claro/oscuro, y **cero librerías de UI** (ni Material, ni DaisyUI). Todo el contenido vive en un solo archivo TypeScript (`products.service.ts`, 2 430 líneas) del que se **derivan** sidebar, buscador y breadcrumbs. Ese principio de "contenido primero, UI derivada" es la base del plan: extendemos el **modelo de datos** y los componentes leen lo nuevo, en lugar de escribir HTML por manual.
- **Ya existe la mitad de la plantilla objetivo**: pasos numerados (`ManualStepList`), recuadro de reglas de negocio (dentro de `ManualStepList`), capturas con carrusel y lightbox, scroll-spy, sidebar con grupos contraíbles (el flag `collapsible` ya existe, pero solo se usa en el listado de productos), aviso de "Captura pendiente". Falta: tabla de campos, marcadores sobre la captura, FAQ, índice "En esta página", Ctrl+K y etiquetas por manual.
- **No hay ninguna conexión MCP a Odoo configurada** (ni en el proyecto ni en tu usuario). Conectarla tú mismo es viable **si** un administrador de Odoo te da (o te deja crear) un usuario técnico con su token; todo lo demás (configurar Claude Code, variables de entorno) lo puedes hacer tú.
- **Plan en 7 etapas + una etapa 0 de preparación**, cada una entregable por separado y sin romper lo existente: todos los campos nuevos del modelo son **opcionales**, así que los manuales que no se migren siguen viéndose igual.
- **Riesgo principal no técnico**: el Academy se publica en **GitHub Pages**. Si el repositorio o el sitio son públicos, cualquier dato personal en una captura de producción queda expuesto en Internet. Hay que resolverlo antes de subir la primera captura nueva (ver Riesgos y Preguntas pendientes).

---

## 2. Análisis del proyecto

### 2.1 Stack

| Aspecto         | Hallazgo                                                                                                                                                             | Dónde se ve                                 |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Angular         | `^21.2.0` (CLI/build `^21.2.7`), builder `@angular/build:application` (esbuild)                                                                                      | `package.json`, `angular.json`              |
| Componentes     | 100 % **standalone**, `OnPush`, `input()/output()`, signals, `@if/@for`. No hay NgModules                                                                            | todos los `.ts` de `src/app`                |
| Estado          | Solo signals/`computed` nativos; sin NgRx ni similares                                                                                                               | `products.service.ts`, `sidebar.service.ts` |
| Estilos         | **Tailwind CSS 4.1** vía PostCSS (`.postcssrc.json`), tokens semánticos en `@theme` + `.dark`                                                                        | `src/styles.css`                            |
| Librerías de UI | **Ninguna** (no Material, no DaisyUI, no CDK). Iconos = SVG inline (Heroicons copiados a mano)                                                                       | `sidebar.ts:252` (`iconPath`)               |
| Formularios     | Reactive Forms solo en el buscador                                                                                                                                   | `shared/ui/search/search.ts`                |
| Tests           | Vitest 4 + jsdom vía `@angular/build:unit-test`. Solo 2 specs: `app.spec.ts`, `product-card.spec.ts`                                                                 | —                                           |
| Formato         | Prettier (100 cols, comillas simples). **Sin ESLint**                                                                                                                | `.prettierrc`                               |
| Router          | Lazy loading de todo; `withComponentInputBinding`, `paramsInheritanceStrategy: 'always'`, `anchorScrolling`, View Transitions con respeto a `prefers-reduced-motion` | `app.config.ts`                             |

**Por qué importa:** sin librería de UI, cada componente nuevo (acordeón, tooltip, diálogo) lo construimos con HTML nativo + Tailwind. Eso es una ventaja: elementos nativos como `<details>/<summary>` o `<dialog>` traen accesibilidad de teclado gratis y no agregan peso.

### 2.2 Estructura y rutas

```
src/app/
├─ app.config.ts / app.routes.ts      → shell + rutas raíz
├─ core/
│  ├─ layout/ shell, header, sidebar (+ sidebar.service, section-scroll-spy), breadcrumbs
│  ├─ routing/ main-content-viewport-scroller.ts  (scroll dentro de <main>, no window)
│  ├─ search/ search.service.ts       (índice cliente derivado de PRODUCTS)
│  └─ theme/ theme.service.ts
├─ features/
│  ├─ home/  not-found/
│  └─ products/
│     ├─ data/ products.service.ts (CONTENIDO), product-sidebar.ts
│     ├─ product-list/  product-detail/  product-manual/
│     └─ products.routes.ts
└─ shared/ models/ pipes/ (highlight) ui/ utils/ (slugify, normalizeText)
```

| Ruta                      | Componente      | Contenido                                                               |
| ------------------------- | --------------- | ----------------------------------------------------------------------- |
| `/`                       | `Home`          | landing con tarjetas                                                    |
| `/productos`              | `ProductList`   | listado                                                                 |
| `/productos/:slug`        | `ProductDetail` | doc. funcional + técnica (anclas `func-*`, `tec-*`)                     |
| `/productos/:slug/manual` | `ProductManual` | matriz de capacidades, pasos comunes, roles (`rol-*`), guías (`guia-*`) |
| `**`                      | `NotFound`      | 404                                                                     |

### 2.3 Cómo se guarda el contenido y cómo se cargan las imágenes

- **Contenido**: objetos TypeScript tipados (`Product`, `DocSection`, `ManualRole`, `ManualStep`, `ManualGuide`…) en `src/app/shared/models/product.model.ts`, instanciados en el array `PRODUCTS` de `src/app/features/products/data/products.service.ts`. No hay JSON, Markdown ni backend. Ventaja: el compilador valida cada manual (un campo mal escrito rompe el build, no la página). Desventaja: un archivo enorme y editar contenido exige saber TypeScript.
- **Imágenes**: archivos `.jpg` en `public/products/<producto>/manual/<rol>/NN-nombre.jpg` (5.9 MB en total en `public/`), copiados tal cual al build (`angular.json → assets: public/**`). Se referencian con ruta relativa (`src: 'products/odoo/manual/...'`) más `width`/`height`/`alt`, y se pintan con `NgOptimizedImage` (`[ngSrc]`), que da lazy-loading y evita saltos de layout. **Sin loader de imágenes**, así que no se generan `srcset` responsivos.
- Rutas relativas + `--base-href /estevez-academy/` en CI hacen que las imágenes funcionen en GitHub Pages.

### 2.4 Componentes reutilizables para la plantilla nueva

| Existente                                                                      | Qué hace hoy                                                                               | Cómo se reutiliza                                                                                           |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| `shared/ui/manual-step-list/manual-step-list.ts`                               | lista numerada de pasos, reglas de negocio (recuadro ámbar), capturas, "Captura pendiente" | base de `manual-step`: se le extraen el recuadro de reglas (→ `business-rule-callout`) y el paso individual |
| `shared/ui/screenshot-block/screenshot-block.ts`                               | decide imagen única vs carrusel, emite apertura del lightbox                               | se mantiene; dentro se monta el nuevo `screenshot-hotspot` cuando la captura tiene marcadores               |
| `shared/ui/screenshot-carousel/…`                                              | carrusel con flechas y puntos                                                              | se mantiene para pasos con varias capturas                                                                  |
| `shared/ui/image-lightbox/…`                                                   | modal con teclado (Esc/←/→) y foco al botón cerrar                                         | se mantiene; se le corrige el manejo de foco (ver problemas)                                                |
| `shared/ui/status-list/…` + constantes `*_BADGE_CLASSES` en `product.model.ts` | etiquetas de estado con colores claro/oscuro                                               | patrón a copiar para etiquetas "Nuevo/Actualizado"                                                          |
| `core/layout/sidebar/sidebar.ts`                                               | grupos con `collapsible`, indicador del activo, `aria-current`                             | ya soporta acordeón; solo hay que activarlo en páginas de producto                                          |
| `core/layout/sidebar/section-scroll-spy.ts`                                    | detecta la sección visible                                                                 | se reutiliza tal cual para el índice "En esta página"                                                       |
| `core/search/search.service.ts` + `shared/ui/search/search.ts`                 | combobox accesible con teclado y `aria-live`                                               | se amplía el índice y se agrega Ctrl+K                                                                      |
| `shared/pipes/highlight.pipe.ts`                                               | resalta el término buscado (escapa HTML antes, seguro)                                     | se aplica también a campos, reglas y FAQ                                                                    |
| Tabla de "Matriz de capacidades" en `product-manual.html`                      | tabla con `scope`, scroll horizontal                                                       | patrón visual para `field-table`                                                                            |

### 2.5 Compilación y despliegue

- Scripts (`package.json`): `start` (ng serve), `build` (producción por defecto, con presupuestos 500 kB aviso / 1 MB error), `watch`, `test`.
- **No hay Docker.**
- CI: `.github/workflows/deploy.yml` — en push a `main`: `npm ci` → `npm run build -- --base-href /estevez-academy/` → copia `index.html` a `404.html` (truco para que el router SPA funcione al recargar en Pages) → `deploy-pages`. **No corre los tests** antes de desplegar.

### 2.6 Problemas encontrados

**Mantenibilidad / duplicación**

1. `products.service.ts` con 2 430 líneas y 5 productos: conflictos de merge seguros cuando varias personas documenten módulos a la vez, y difícil de revisar.
2. Dos modelos de "paso": `ManualStep` (descripción en array, reglas, varias capturas) y `ManualGuideStep` (descripción string, una captura). Las guías renderizan su propio `<ol>` en `product-manual.html` duplicando el marcado de `ManualStepList` (círculo numerado, línea lateral).
3. Los ids de sección se construyen en **tres lugares** con la misma fórmula (`rol-${id}`, `guia-${id}`, `comun-${slug}`): `product-manual.ts` (sectionIds), `product-sidebar.ts` y `search.service.ts`. Si uno cambia, los enlaces se rompen en silencio.
4. Iconos SVG copiados como strings en varios componentes.

**Funcionalidad que el objetivo necesita y hoy falla** 5. Los pasos de un rol **no tienen ancla propia** (`idPrefix` solo se pasa a los pasos comunes). Por eso el buscador manda al inicio del rol, no al paso, y no se puede enlazar "Paso 4 de Contratos". 6. El buscador **no indexa** guías, pasos comunes, reglas de negocio ni la matriz. 7. En páginas de producto el sidebar lista **todas** las secciones abiertas (funcional + técnica + manual): es la navegación "tediosa" que mencionan. El soporte de acordeón existe pero no se usa ahí. 8. "Contratos" no es un manual: es un paso dentro de Empleados → Encargado de RRHH. Lo mismo con los dashboards (pasos dentro de Reclutamiento y Asistencia).

**Accesibilidad** 9. `src/index.html` declara `lang="en"` con contenido en español: los lectores de pantalla pronuncian mal todo el sitio (falla AXE `html-lang-valid`/WCAG 3.1.1). 10. `text-justify` en casi todos los párrafos: genera "ríos" de espacios y es una mala práctica de legibilidad (WCAG 1.4.8). Mejor alinear a la izquierda. 11. Carrusel con `role="tablist"`/`role="tab"` sin `tabpanel` asociado: ARIA incorrecto (AXE lo marca). 12. Lightbox: no atrapa el foco dentro del modal ni lo devuelve al botón que lo abrió al cerrar. 13. En las guías, el número del paso no tiene `aria-hidden` (sí en `ManualStepList`): se lee duplicado. 14. Algunos colores crudos (`bg-blue-600`, `focus-visible:ring-blue-600`) en lugar de tokens; funcionan, pero conviene verificar contraste en oscuro.

**Rendimiento** 15. Todo el contenido (incluidos los 5 productos) se carga en el bundle principal porque `ProductsService` lo importa el `SearchService` del header. Hoy cabe en el presupuesto; con documentación "detallada" de cada módulo crecerá. Hay que vigilar el budget de 500 kB. 16. Capturas en JPG sin `srcset`; en móvil se descarga la imagen de 1519 px completa. Aceptable por ahora; WebP reduciría ~30 %.

**Pruebas / CI** 17. Casi sin tests y el CI no los ejecuta: un manual con ruta de imagen rota se despliega igual.

**Contenido** 18. 7 pasos marcados `pendingScreenshots: true`. Hay reglas que describen limitaciones **del ambiente local** ("en este ambiente de pruebas…", sincronización con CodeIgniter que no responde): al documentar desde producción hay que revisarlas una por una.

### 2.7 Inventario de manuales

**Vigiliner** (`slug: vigiliner`, disponible) — 4 roles, 8 guías, pasos comunes.

| Rol / guía                                                                               | Pasos                                                                                                              | Capturas                            |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ----------------------------------- |
| Pasos comunes: Mi perfil                                                                 | 1                                                                                                                  | —                                   |
| Super Administrador                                                                      | 9 (Dashboard, Mapa Global, Empresas, Usuarios, Unidades, GPS, SIM, Reportes, Configuración)                        | `vigiliner/manual/super-admin` (16) |
| Admin de empresa                                                                         | 11 (Dashboard, Mapa, Acciones remotas, Unidades, Conductores, Usuarios, Geocercas, Incidencias, Alertas, Reportes) | `company-admin` (13)                |
| Monitorista                                                                              | 5                                                                                                                  | `monitor` (3)                       |
| Cliente visualización                                                                    | 1                                                                                                                  | —                                   |
| Guías: alta empresa, usuario, unidad, GPS, teléfono/SIM, conductor, geocerca, incidencia | 1–3 c/u                                                                                                            | `crud` (10)                         |

**Odoo ERP** (todos `en-progreso`)

| Manual (slug)                            | Rol                                                           | Pasos                                                                              | Carpeta de capturas                 |
| ---------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ----------------------------------- |
| Reclutamiento (`odoo-reclutamiento`)     | Solicitante                                                   | 4                                                                                  | `solicitante` (4)                   |
|                                          | Aprobador                                                     | 2                                                                                  | `aprobador` (2)                     |
|                                          | Reclutador                                                    | 5 — incluye **Dashboard de Reclutamiento**                                         | `reclutador` (5)                    |
|                                          | Instructor de manejo                                          | 2                                                                                  | `instructor-manejo` (2)             |
|                                          | Doctor                                                        | 1                                                                                  | `doctor` (1)                        |
|                                          | Guías: Registrar requisición, Publicar vacante                | 3 / 2                                                                              | —                                   |
| Empleados (`odoo-empleados`)             | Encargado de RRHH                                             | 9 — incluye **Contratos**, Préstamos (sin captura), Alta/cambio/baja (sin captura) | `encargado-rrhh` (10)               |
|                                          | Empleado (autoservicio)                                       | 2                                                                                  | `empleado`, `empleado-autoservicio` |
|                                          | Jefe directo / Aprobador                                      | 1                                                                                  | —                                   |
|                                          | Guías: Acta administrativa, Solicitar vacaciones, Dar de baja | 3 c/u                                                                              | —                                   |
| Asistencia (`odoo-asistencia`)           | Empleado                                                      | 3 (incluye modo quiosco)                                                           | `empleado-asistencia` (4)           |
|                                          | Encargado de Asistencia                                       | 4 — incluye **Dashboard de puntualidad**                                           | `encargado-asistencia` (5)          |
|                                          | Guías: Aprobar asistencia, Reporte de nómina                  | 2 / 3                                                                              | —                                   |
| Tiempo personal (`odoo-tiempo-personal`) | Empleado                                                      | 2                                                                                  | `empleado-tiempo` (2)               |
|                                          | Jefe directo / Encargado                                      | 7                                                                                  | `encargado-tiempo` (8)              |
|                                          | Guías: Solicitar tiempo personal, Aprobar solicitud           | 3 / 2                                                                              | —                                   |

Cada producto además tiene documentación funcional y técnica en `/productos/:slug`.

---

## 3. Conexión MCP Gateway (Odoo)

### 3.1 Diagnóstico actual

`claude mcp list` devuelve solo:

- `claude.ai Claude Docs` y `claude.ai Atlassian MCP` (conectores de tu cuenta claude.ai),
- `pencil` (en `~/.claude.json`, ámbito usuario).

En el proyecto **no existe `.mcp.json`**. `.claude/settings.local.json` solo tiene permisos de comandos. `.vscode/mcp.json` configura el servidor MCP de **Angular CLI para VS Code/Copilot**, no para Claude Code. **Conclusión: no hay ninguna conexión a Odoo**.

### 3.2 Qué datos se necesitan y de dónde salen

> No pude ver el módulo "MCP Gateway" (está en el servidor de Odoo, no en este repo), así que los detalles exactos se marcan como pendientes. Lo siguiente es lo que hay que reunir y dónde suele estar en Odoo 18.

| Dato                                                           | Para qué                                                                                                             | Dónde se obtiene                                                                                                                                                                                                                             | ¿Quién?                                                                        |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| **URL del endpoint** (p. ej. `https://<odoo-prod>/<ruta-mcp>`) | dirección a la que se conecta Claude                                                                                 | Ajustes → (sección del módulo MCP Gateway) o su documentación; a veces se ve en la ficha del módulo en Apps                                                                                                                                  | Admin (o leerlo de la doc del módulo)                                          |
| **Transporte**                                                 | Claude Code soporta `http` (Streamable HTTP, el actual), `sse` (antiguo) y `stdio` (proceso local)                   | documentación del módulo. Un módulo instalado **dentro de Odoo** casi seguro es `http` o `sse`                                                                                                                                               | — (pendiente confirmar)                                                        |
| **Credencial** (API key / token Bearer)                        | autenticar las peticiones                                                                                            | Dos opciones según el módulo: (a) token propio generado en la configuración del MCP Gateway; (b) **API key estándar de Odoo**: Mi perfil → Preferencias → pestaña _Seguridad de la cuenta_ → _Nueva clave API_ (se muestra **una sola vez**) | Si es (b) y tienes usuario, la generas **tú**; si es (a), normalmente un admin |
| **Usuario de Odoo**                                            | define **qué puede ver** Claude: el MCP hereda los permisos (grupos, reglas de registro) del usuario dueño del token | Ajustes → Usuarios y compañías → Usuarios                                                                                                                                                                                                    | **Admin** para crearlo y asignarle grupos                                      |
| **Nombre de la base de datos**                                 | algunos gateways lo piden si el servidor tiene varias BD                                                             | URL `/web/database/selector` o el admin                                                                                                                                                                                                      | —                                                                              |
| **Acceso de red**                                              | si producción está detrás de VPN/IP permitidas, tu equipo debe poder llegar a la URL                                 | infraestructura                                                                                                                                                                                                                              | Admin/infra                                                                    |

### 3.3 Pasos para configurarlo en Claude Code (cuando tengas los datos)

La idea clave: **el secreto vive en una variable de entorno de tu usuario de Windows**; la configuración solo guarda el _nombre_ de la variable.

1. **Guardar el token como variable de entorno de usuario** (PowerShell, una vez; no queda en el historial del repo):

   ```powershell
   [Environment]::SetEnvironmentVariable('ODOO_MCP_URL',   'https://<odoo-prod>/<ruta-mcp>', 'User')
   [Environment]::SetEnvironmentVariable('ODOO_MCP_TOKEN', '<pega-aquí-el-token>',          'User')
   ```

   Cierra y vuelve a abrir la terminal (y Claude Code) para que las tome. Para no dejar el token en el historial de PowerShell, puedes pegarlo con `Read-Host -AsSecureString` y convertirlo, o definirlo desde _Panel de control → Variables de entorno_.

2. **Elegir dónde vive la configuración** — recomiendo **ámbito proyecto con `.mcp.json`** porque Claude Code expande `${VARIABLE}` dentro de él: el archivo se puede versionar (no contiene secretos) y cualquier compañero solo define sus propias variables. Contenido propuesto (lo crearíamos en la etapa correspondiente, no ahora):

   ```json
   {
     "mcpServers": {
       "odoo": {
         "type": "http",
         "url": "${ODOO_MCP_URL}",
         "headers": { "Authorization": "Bearer ${ODOO_MCP_TOKEN}" }
       }
     }
   }
   ```

   _(Si el módulo usa otra cabecera —p. ej. `X-API-Key`— o `sse`, se ajusta `type`/`headers`.)_
   Alternativa sin archivo en el repo: `claude mcp add --scope user --transport http odoo <url> --header "Authorization: Bearer <token>"` — **ojo**: así el token se escribe **en texto plano** en `~/.claude.json` (fuera del repo, pero en disco). Por eso prefiero `.mcp.json` + variables.

3. **Aprobar y verificar**: al abrir Claude Code en el proyecto pedirá aprobar el servidor del `.mcp.json`. Luego `claude mcp list` debe mostrar `odoo ✔ Connected`, y dentro de la sesión `/mcp` lista sus herramientas.

4. **Primera prueba de solo lectura**: pedir algo inocuo, p. ej. "lista los campos del modelo `hr.contract`" (metadatos, sin datos personales).

5. **Permisos de Claude Code**: dejar las herramientas de escritura del MCP (si existen: `create`, `write`, `unlink`…) **sin permiso automático**, para que cada intento pida confirmación; y permitir solo las de lectura de metadatos.

### 3.4 Uso seguro en producción

1. **Usuario técnico dedicado** (p. ej. "Claude Academy – solo lectura"), nunca tu usuario personal ni un admin.
2. **Permisos mínimos**: el objetivo es leer **estructura y configuración** (modelos, campos, etiquetas, si son obligatorios, selecciones, etapas, tipos de ausencia, reglas, automatizaciones), no expedientes. Lo ideal:
   - Grupos con lectura sobre `ir.model`, `ir.model.fields`, `ir.ui.view`, `ir.ui.menu`, etapas (`hr.recruitment.stage`), tipos (`hr.leave.type`, `hr.contract.type`), acciones automatizadas (`base.automation`), crons (`ir.cron`).
   - **Sin** acceso a registros de `hr.employee`, `hr.contract`, `hr.applicant`, `hr.attendance` con datos reales, o restringido con reglas de registro.
   - Si el módulo MCP Gateway tiene su propia lista blanca de modelos/operaciones, configurarla con esos modelos y **solo lectura**.
3. **Sin datos personales en manuales ni capturas**: nombres, RFC, CURP, NSS, CLABE, salarios, fotos, direcciones, historias clínicas. Ver el flujo de capturas de la Etapa 4.
4. **Token con caducidad** (las API keys de Odoo 18 permiten fecha de expiración) y revocarlo al terminar la documentación.
5. **Nada de secretos en el repo**: `.mcp.json` solo con `${VARIABLES}`; nunca pegar tokens en `CLAUDE.md`, issues ni commits.
6. Si existe un **staging clonado de producción con datos anonimizados**, conectarse ahí primero: misma configuración, cero riesgo.

### 3.5 Qué puedes hacer tú y qué requiere administrador

| Tú (sin permisos especiales)                                                             | Requiere administrador de Odoo / infraestructura                           |
| ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Definir variables de entorno y `.mcp.json`                                               | Crear el usuario técnico y asignarle grupos/reglas                         |
| Generar tu propia API key **si** el gateway acepta API keys estándar y ya tienes usuario | Configurar el módulo MCP Gateway (lista blanca, tokens propios, activarlo) |
| Verificar conexión, listar herramientas, configurar permisos de Claude Code              | Confirmar URL, transporte, cabecera de auth y BD                           |
| Hacer consultas de metadatos y redactar manuales                                         | Abrir red/VPN/IP si producción no es accesible desde tu equipo             |
| Tomar capturas con tu propio usuario de la UI                                            | Crear registros de demostración o un staging anonimizado                   |

---

## 4. Plan por etapas

Principios que aplican a todas:

- **Todo campo nuevo del modelo es opcional** → los manuales sin migrar se ven igual. Así cada etapa se puede desplegar sola.
- **El contenido manda, la UI se deriva** (como ya hace el proyecto): sidebar, índice, buscador y etiquetas leen los mismos datos.
- **Sin dependencias nuevas.** Todo se resuelve con HTML nativo, Tailwind y APIs del navegador.
- Cada etapa termina con `npm test` + `npm run build` verdes y revisión visual en claro/oscuro, móvil y escritorio.

### Etapa 0 — Preparación (sin cambios visibles)

|                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Archivos**   | `src/index.html` (`lang="es"`); dividir `products.service.ts` en `features/products/data/content/vigiliner.ts`, `odoo-reclutamiento.ts`, `odoo-empleados.ts`, `odoo-asistencia.ts`, `odoo-tiempo-personal.ts` (cada uno exporta un `Product`; el servicio solo los junta); nuevo `features/products/data/manual-anchors.ts` con funciones `roleAnchor(id)`, `guideAnchor(id)`, `stepAnchor(roleId, step)`; usarlas en `product-manual.ts`, `product-sidebar.ts`, `search.service.ts`; `.github/workflows/deploy.yml` agrega `npm test` antes del build; nuevo `data/products-content.spec.ts` |
| **Por qué**    | Partir el archivo evita conflictos cuando se documenten 4 módulos en paralelo. Centralizar las anclas evita que sidebar, buscador e índice se desincronicen (problema 3). El spec valida contenido (slugs únicos, anclas únicas, cada `src` existe en `public/`, cada captura tiene `alt`) para que el CI bloquee una imagen rota                                                                                                                                                                                                                                                             |
| **Dificultad** | Baja                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **Riesgos**    | Mover el contenido sin querer cambiar un texto. Mitigación: es un _move_ puro, se compara la salida del build (mismas rutas/anclas)                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Validación** | Build idéntico visualmente; `npm test` verde; recorrer sidebar y buscador; con un `src` roto a propósito, el spec falla                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |

### Etapa 1 — Componentes base de la plantilla

**Cambios al modelo (`shared/models/product.model.ts`)** — todos opcionales:

```ts
interface ManualStep {
  id?: string; // ancla estable del paso (si falta, se deriva del título)
  fields?: readonly ManualField[];
  businessRules?: readonly string[]; // ya existe
  // ...lo actual
}
interface ManualField {
  name: string;
  required: boolean;
  howTo: string;
  example?: string;
}
interface ScreenshotMarker {
  n: number;
  x: number;
  y: number;
  label: string;
  stepId?: string;
} // x/y en % (0–100)
interface ManualScreenshot {
  /* lo actual */ markers?: readonly ScreenshotMarker[];
}
interface ManualFaq {
  question: string;
  answer: string;
}
```

Y unificar `ManualGuideStep` con `ManualStep` (la guía pasa a usar el mismo componente).

**Componentes nuevos en `shared/ui/`** (OnPush, inline template, tokens semánticos):

| Componente                                       | Responsabilidad                                                                                                                                                                                                                           | Reutiliza                                                                              |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `manual-step/manual-step.ts`                     | un paso: número, título, descripción, campos, reglas, captura                                                                                                                                                                             | se extrae del `@for` de `ManualStepList`, que queda como lista que itera `manual-step` |
| `screenshot-hotspot/screenshot-hotspot.ts`       | imagen + marcadores numerados posicionados con `left/top` en **%** (escalan con la imagen en cualquier pantalla). Cada marcador es un `<button>` con `aria-label` ("Marcador 3: botón Generar Contrato"); al pulsar uno emite el `stepId` | `NgOptimizedImage`; lo monta `ScreenshotBlock` cuando la captura tiene `markers`       |
| `field-table/field-table.ts`                     | tabla Campo / Obligatorio / Qué escribir / Ejemplo; en móvil se apila como tarjetas                                                                                                                                                       | patrón de la matriz de capacidades; `HighlightPipe`                                    |
| `business-rule-callout/business-rule-callout.ts` | recuadro de reglas (variantes `rule`, `warning`, `tip`), con `role="note"`                                                                                                                                                                | se extrae tal cual de `ManualStepList`                                                 |

**Interacción "paso ↔ zona de la imagen"** (lo que pidieron como "dinámico"): un pequeño servicio con signal `focusedStepId` (en `features/products/product-manual/`). Al hacer clic en el número de un paso → se hace scroll suave a la captura y se resalta (anillo + pulso) el marcador de ese paso; al pulsar un marcador → scroll al paso. Se respeta `prefers-reduced-motion` y el scroll usa `#main-content` (igual que `MainContentViewportScroller`).

|                |                                                                                                                                                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dificultad** | Media (la parte delicada es el hotspot)                                                                                                                                                                                                      |
| **Riesgos**    | Marcadores desalineados si cambia la captura → por eso coordenadas en %, y la Etapa 4 fija un tamaño de ventana estándar. Un componente nuevo puede superar el budget `anyComponentStyle` de 4 kB → usar solo clases Tailwind                |
| **Validación** | Specs de `field-table` (renderiza filas, "Obligatorio" con texto y no solo color), de `screenshot-hotspot` (posición %, `aria-label`, emite `stepId`), y que un manual sin campos nuevos se vea igual que antes. AXE en DevTools sin errores |

### Etapa 2 — Manual piloto: Contratos

|                       |                                                                                                                                                                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Archivos**          | `data/content/odoo-empleados.ts` (o nuevo `odoo-contratos.ts`, según la pregunta pendiente #2); `product-manual.html` para pintar propósito y FAQ; capturas del piloto                                                                |
| **Por qué Contratos** | Es prioridad, tiene reglas de negocio claras (numeración automática, duración → fecha fin, estado "Vencido" al crear, copia de datos bancarios) y hoy es solo un paso: permite probar la plantilla completa en un alcance acotado     |
| **Contenido**         | Propósito · pasos: crear contrato, elegir duración, revisar datos heredados, generar documento, addendum, cancelar · tabla de campos · reglas · FAQ ("¿Por qué mi contrato nació Vencido?") · marcadores en la captura del formulario |
| **Dificultad**        | Media                                                                                                                                                                                                                                 |
| **Riesgos**           | Las capturas definitivas dependen de la Etapa 4 → se puede arrancar con las actuales para validar la plantilla y reemplazarlas después sin tocar código (solo `src`, `width`, `height`, `markers`)                                    |
| **Validación**        | Revisión con alguien de RRHH: ¿puede crear un contrato solo con el manual? Revisión AXE, móvil 375 px, teclado de punta a punta                                                                                                       |

### Etapa 3 — Navegación contraíble e índice "En esta página"

|                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Archivos**   | `features/products/data/product-sidebar.ts` (marcar grupos `collapsible: true` y agrupar el manual por rol, con los pasos como hijos); `core/layout/sidebar/sidebar.ts` (auto-expandir el grupo que contiene el `activeFragment`; recordar grupos abiertos en la sesión); botón para colapsar todo el sidebar en escritorio (estado en `SidebarService`); nuevo `shared/ui/on-this-page/on-this-page.ts` (columna derecha en `xl`, botón desplegable arriba en móvil) alimentado por las mismas anclas y por `observeActiveSection`; FAQ y bloques largos con `<details>/<summary>` |
| **Por qué**    | El acordeón ya está implementado y probado en el listado de productos: activarlo es más barato y seguro que un menú nuevo. `<details>` nativo da teclado y lectores de pantalla sin JS. El índice reutiliza el scroll-spy existente en vez de un segundo observador                                                                                                                                                                                                                                                                                                                 |
| **Dificultad** | Media                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **Riesgos**    | El breadcrumb usa el fragmento activo: si los pasos ganan anclas, el breadcrumb podría crecer un nivel → decidir si muestra el paso o solo el rol. Contenido dentro de `<details>` cerrado no lo encuentra el buscador al resaltar → abrir el `<details>` cuando el destino del buscador esté dentro                                                                                                                                                                                                                                                                                |
| **Validación** | Probar en 375/768/1280/1920 px; navegar solo con teclado; el indicador del sidebar sigue al scroll; lector de pantalla anuncia "expandido/contraído"                                                                                                                                                                                                                                                                                                                                                                                                                                |

### Etapa 4 — Flujo para tomar las capturas nuevas en producción

Es un **procedimiento**, no código (más un pequeño check automatizado):

1. **Entorno**: preferir staging clonado de prod con datos anonimizados. Si no existe, en producción con una **compañía/registros de demostración** creados por el admin (empleado "Juan Pérez Demo", RFC ficticio, etc.).
2. **Estandarizar**: mismo navegador, ventana **1440×900**, zoom 100 %, tema claro de Odoo, idioma español, mismo usuario por rol, barra de favoritos oculta. Así todas las capturas miden lo mismo y los marcadores en % son reutilizables.
3. **Nombrado**: `public/products/odoo/manual/<rol>/NN-slug.jpg` (se conserva la convención actual; el número coincide con el orden del paso).
4. **Datos sensibles**: revisar cada captura antes de guardarla; si aparece un dato real, rehacerla con datos demo (pixelar es el último recurso).
5. **Registro**: en el modelo, cada captura nueva podría llevar `capturedAt` (opcional) para saber cuáles ya vienen de producción.
6. **Herramienta**: manual (navegador + recorte), o con Claude in Chrome tomando capturas en una pestaña con tu sesión; ambas sin dependencias nuevas. Optimización a WebP: opcional y solo si se decide (sin dependencia: exportar desde el editor de imágenes).
7. **Check automático** (del spec de la Etapa 0): ruta existe, `width/height` declarados coinciden con el archivo, sin imágenes huérfanas en `public/`.

|                |                                                                                                                |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| **Dificultad** | Baja técnica / alta operativa (depende de accesos y datos demo)                                                |
| **Riesgos**    | Exponer datos personales (ver Riesgos); capturas que quedan viejas en el siguiente cambio de Odoo              |
| **Validación** | Checklist por captura (tamaño, sin PII, coincide con el paso); spec verde; revisión visual del manual completo |

### Etapa 5 — Contenido de cada módulo con datos de Odoo vía MCP

|                |                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Orden**      | Contratos (ya piloto) → Empleados → Reclutamiento → Dashboard(s) → Asistencia → Tiempo personal                                                                                                                                                                                                                                                                                                                                       |
| **Método**     | Por cada formulario: consultar por MCP los campos del modelo (`ir.model.fields`: etiqueta, `required`, tipo, opciones de selección, ayuda), las etapas/estados, las acciones automatizadas y los crons → convertirlo en `fields`, `businessRules` y `faq` en el archivo de contenido. Las reglas que no se ven en metadatos (lógica Python de `custom_addons`) se confirman leyendo el código del ERP o preguntando al equipo de Odoo |
| **Archivos**   | Solo `data/content/*.ts` y capturas                                                                                                                                                                                                                                                                                                                                                                                                   |
| **Por qué**    | Sacar los campos de la fuente real evita documentar de memoria y detecta campos obligatorios que cambiaron. Separar contenido de código hace que esta etapa sea **solo datos**: no rompe nada                                                                                                                                                                                                                                         |
| **Dificultad** | Media-alta (volumen)                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Riesgos**    | Metadatos ≠ uso real (un campo "no obligatorio" en el modelo puede serlo por una regla de vista o de negocio); reglas actuales que describen el ambiente local y ya no aplican (problema 18); crecimiento del bundle                                                                                                                                                                                                                  |
| **Validación** | Revisión de cada manual por un usuario del rol; comparar campos obligatorios contra el formulario real; vigilar el tamaño del bundle en el build                                                                                                                                                                                                                                                                                      |

### Etapa 6 — Buscador Ctrl+K y etiquetas de estado

|                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Archivos**   | `core/search/search.service.ts` (indexar pasos comunes, guías, campos, reglas y FAQ; cada resultado apunta al **ancla del paso**); `shared/ui/search/search.ts` (atajo `Ctrl/⌘+K` vía `host: { '(document:keydown)': … }` que enfoca el combobox, indicador visual "Ctrl K"); `shared/models/search-result.model.ts` (nuevos `kind`: guía, campo, regla, FAQ); `product.model.ts`: `manualBadge?: 'nuevo' \| 'actualizado'` y `updatedAt?` en producto y paso, más constante `MANUAL_BADGE_CLASSES` (mismo patrón que `PRODUCT_STATUS_BADGE_CLASSES`); mostrar la etiqueta en `product-card`, sidebar y encabezado del paso |
| **Por qué**    | Reutilizar el combobox accesible que ya existe en vez de un modal nuevo: menos código y conserva ARIA probado. Las etiquetas viven en los datos para que tarjeta, sidebar y buscador las muestren sin lógica duplicada                                                                                                                                                                                                                                                                                                                                                                                                      |
| **Dificultad** | Baja-media                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Riesgos**    | Ctrl+K choca con atajos del navegador en algunos sistemas → `preventDefault` solo si el foco no está en un campo editable. Etiquetas "Nuevo" que nunca se quitan → derivarlas de `updatedAt` (p. ej. "Actualizado" si < 30 días) en vez de marcarlas a mano                                                                                                                                                                                                                                                                                                                                                                 |
| **Validación** | Specs del `SearchService` (encuentra un campo y devuelve el ancla del paso correcto); prueba de teclado; badge con texto, no solo color                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |

### Etapa 7 — Pruebas finales

|                |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Qué**        | Responsive (375, 768, 1024, 1440, 1920 px; claro/oscuro); accesibilidad (AXE/Lighthouse en cada ruta, teclado, foco visible, lector de pantalla en un manual completo, contraste); corrección de los problemas 10–14 si no se resolvieron antes (justificado, carrusel ARIA, foco del lightbox); enlaces/anclas (spec: cada fragmento del sidebar y del buscador existe en la página); imágenes rotas (spec de la Etapa 0); build de producción con `--base-href /estevez-academy/` servido localmente para probar rutas de Pages |
| **Dificultad** | Media                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Riesgos**    | Descubrir problemas tarde → por eso cada etapa ya incluye su validación y aquí solo se consolida                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Validación** | Lighthouse Accesibilidad ≥ 95 en home, detalle y manual; cero errores AXE; checklist firmada por quien recibe la entrega                                                                                                                                                                                                                                                                                                                                                                                                          |

---

## 5. Riesgos

| #   | Riesgo                                                                                        | Impacto                    | Mitigación                                                                                                                                           |
| --- | --------------------------------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | **Datos personales en capturas de producción** y sitio en GitHub Pages potencialmente público | Alto (legal/LFPDPPP)       | Datos demo/staging anonimizado, revisión por captura, confirmar visibilidad del repo y de Pages antes de subir nada                                  |
| 2   | Token del MCP con más permisos de los necesarios                                              | Alto                       | Usuario técnico de solo lectura, lista blanca de modelos, caducidad y revocación                                                                     |
| 3   | Dependencia de terceros (admin de Odoo) para accesos                                          | Medio (bloquea Etapas 4–5) | Pedir accesos ya; las Etapas 0–3 no dependen de Odoo                                                                                                 |
| 4   | Documentar reglas desde metadatos que no reflejan la lógica real                              | Medio                      | Validar con usuarios del rol y con el código de `custom_addons`                                                                                      |
| 5   | Crecimiento del bundle al detallar todos los módulos                                          | Medio                      | Vigilar el budget; si se acerca a 500 kB, cargar el contenido de cada producto de forma diferida (el `SearchService` tendría que esperar a cargarlo) |
| 6   | Marcadores desalineados cuando cambie Odoo                                                    | Bajo                       | Coordenadas en %, tamaño de captura estándar, `capturedAt` para detectar capturas viejas                                                             |
| 7   | Plazo de entrega vs. volumen de contenido                                                     | Alto                       | Priorizar Contratos → Empleados → Reclutamiento → Dashboard; los demás pueden entregarse con la plantilla y contenido actual                         |

---

## 6. Preguntas pendientes

1. **"Dashboard"**: ¿cuál? ¿El Dashboard de Reclutamiento, el de puntualidad de Asistencia, o un dashboard general nuevo de Odoo que todavía no está documentado?
2. **Contratos**: ¿debe ser una tarjeta/manual propio (`odoo-contratos`, como los demás módulos) o seguir dentro de Empleados? ¿Cambió lo suficiente como para justificar un manual aparte?
3. **MCP Gateway**: nombre exacto del módulo y versión (autor en Apps), URL del endpoint, transporte (`http`/`sse`), tipo de autenticación (API key estándar de Odoo o token propio, y nombre de la cabecera), y si requiere nombre de BD.
4. ¿Producción es accesible desde tu red o requiere VPN/IP permitida?
5. ¿Quién es el administrador de Odoo que puede crear el usuario técnico y los datos demo? ¿Existe un **staging** con la configuración de producción?
6. **Visibilidad**: ¿el repositorio y el sitio de GitHub Pages son públicos o privados (Pages privado requiere GitHub Enterprise)? Define si las capturas pueden contener cualquier dato de la empresa.
7. **Vigiliner**: ¿entra en esta entrega (capturas y plantilla nueva) o solo Odoo?
8. ¿Hay fecha límite de entrega? Define cuántos módulos se migran completos y cuáles quedan con contenido actual.
9. ¿Quién valida el contenido funcional de cada módulo (RRHH, Reclutamiento) antes de publicarlo?
10. ¿Se quiere conservar el tema claro de Odoo en todas las capturas aunque el Academy esté en modo oscuro? (recomendado: sí, una sola versión de cada captura).
11. ¿Las reglas actuales que mencionan "este ambiente de pruebas" (sincronización con CodeIgniter, pestaña Préstamos oculta, permiso de "Cambiar Puesto") siguen vigentes en producción?

---

## Verificación de este plan (cómo se comprobará cada etapa)

- `npm test` (incluye el nuevo spec de contenido/imágenes/anclas) y `npm run build` sin advertencias de budget.
- `npm start` y revisión manual en `http://localhost:4200` de home, detalle y manual piloto: claro/oscuro, 375 px y 1440 px, solo teclado.
- AXE/Lighthouse en DevTools sobre `/productos/odoo-empleados/manual`.
- Para MCP: `claude mcp list` → `odoo ✔ Connected` y una consulta de metadatos de `hr.contract`.
