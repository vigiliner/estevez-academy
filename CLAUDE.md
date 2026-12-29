# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Contexto del Proyecto

**Estevez Academy** es el sitio interno de documentación (base de conocimiento) de los productos de Estevez ERP. No es el producto en sí — es la plataforma donde se publica documentación funcional, técnica y manuales de usuario por rol (con capturas de pantalla) de cada producto de la empresa.

## Productos documentados

Hay dos productos en la Academy. Cada uno es una familia (`PRODUCT_FAMILIES`) con una tarjeta por módulo (`PRODUCTS`), en `products.service.ts`:

### Vigiliner

Plataforma SaaS de rastreo GPS de flotillas vehiculares, multi-tenant (multi-empresa), con mapa en tiempo real, comandos remotos a dispositivos GPS (ej. Queclink GV55W) y control de acceso por rol: Super Administrador (cross-tenant), Admin de empresa, Monitorista, Consulta (`viewer`, solo visualización; en pantalla y en los manuales se llama «Cliente visualización»).

Los módulos, pantallas y roles actuales están en `docs/plan-vigiliner.md`. Un usuario o unidad puede asociarse a más de una empresa (multi-empresa / empresa operadora).

Es una familia (`familySlug: 'vigiliner'`) con cinco módulos, todos escritos contra producción: `vigiliner-monitoreo` (piloto), `vigiliner-taller`, `vigiliner-tramites`, `vigiliner-combustible` y `vigiliner-administracion` (solo Super Administrador). Su portada animada es `product-family/fleet-story`: una sola pieza con el título, el mapa y las tarjetas, que en pantallas `xl` cabe sin scroll y pone cada parada sobre su tarjeta (`fleet-route.ts` calcula la carretera). Cada módulo cuenta un capítulo (`moduleStory`); al terminar el día sale otra unidad de otro color, y los textos cambian «EJ-101» por la unidad de turno. La ciudad (`fleet-city.ts`) sigue el tema: de día en claro, de noche en oscuro; sus colores son las variables `--map-*` de `styles.css`.

### Odoo ERP (Estevez.Jor)

Documentación del ERP interno de RRHH sobre Odoo 18 Community, con desarrollos propios de Estevez.Jor (repo `estevez-odoo-erp`, `addons/custom/`) sobre módulos core de Odoo. Es una familia (`PRODUCT_FAMILIES`, `familySlug: 'odoo-erp'`) con un manual por módulo, cada uno en su archivo `features/products/data/content/odoo-<modulo>.ts`, con `status: 'disponible'` y el mismo logo (`products/odoo-erp.webp`). El contenido documenta **producción tal como está** (no un Odoo estándar). Un empleado puede tener roles distintos en cada módulo.

- **`odoo-tiempo-personal`** — vacaciones por antigüedad (LFT) calculadas en periodos (sin asignaciones de Odoo), permisos de ley y de la empresa, incapacidades del IMSS; aprobación jefe → RH. Roles: Empleado, Jefe (aprobador de ausencias), Recursos Humanos, Administrador.
- **`odoo-empleados`** — ficha y expediente del trabajador, organización Dirección → Área → Departamento → Puesto, **contratos** (un contrato a la vez, vencimientos, Contrato Final indefinido, firmado, convenio y finiquito), actas administrativas, alta / cambio de puesto / baja y Tablero de Empleados. Roles: RH (empleados y contratos), Consulta (Atracción), Empleado.
- **`odoo-reclutamiento`** — Requisición de Personal (3 pasos, doble aprobación: Director y su jefe), etapas del postulante con bloqueo por tiempo, prueba de manejo, examen médico, documentos, alta como empleado y Tablero de Reclutamiento. Roles: Solicitante, Aprobador, Reclutador, Instructor de manejo, Doctor.
- **`odoo-asistencia`** — marcar desde el celular con ubicación, geocerca y reconocimiento facial; retardo, aprobación automática, cierre de jornadas sin salida, revisión de RH, intentos fallidos, registro manual, modo automático, guardias sabatinas, avisos por WhatsApp, Tablero y reportes de asistencias, nómina y Legal. Roles: Empleado, RH (oficial), Administrador.

Al agregar un módulo nuevo de Odoo (ej. Nómina), seguir `docs/guia-manual-por-modulo.md`: un archivo de contenido nuevo, capturas de producción con `scripts/capture/` (solo lectura, enmascarado de datos personales) y no tocar sidebar/búsqueda/breadcrumbs (se derivan solos, ver más abajo). Las dudas para RH van a `docs/revision-final-rh.md`, nunca al manual publicado.

**Vigiliner (2026-12-17 a 2026-12-28):** se rehízo igual que Odoo, como familia con un manual por módulo (Monitoreo, Taller Mecánico, Trámites Vehiculares, Combustible y Administración de la plataforma). Plan y reglas en `docs/plan-vigiliner.md`. Capturas con `--app vigiliner`; lo propio de Vigiliner vive en `scripts/capture/vigiliner/` (guard de Supabase, lista de datos a enmascarar y pantallas). En Vigiliner un comando remoto actúa sobre un vehículo en circulación: el guard bloquea todo POST a la app y todas las Edge Functions, sin excepción.

## Comandos

- `npm start` / `npx ng serve` — servidor de desarrollo (`http://localhost:4200`, recarga en caliente).
- `npm run build` — build de producción a `dist/estevez-academy` (el deploy de CI usa `--base-href /estevez-academy/`, ver `.github/workflows/deploy.yml`).
- `npm test` / `npx ng test` — corre toda la suite con Vitest (vía `@angular/build:unit-test`). Sin TTY corre una sola vez; en una terminal interactiva queda en watch mode por defecto.
- `npx ng test --include src/app/app.spec.ts` — corre un solo archivo de test (`--include` acepta glob o ruta de archivo).
- `npx ng test --filter "<regex>"` — corre solo los tests/suites cuyo nombre matchee el patrón.
- `npm run coverage` — la suite con cobertura; genera `coverage/estevez-academy/lcov.info`. Termina con error si la cobertura total baja de 85 % (`coverageThresholds` en `angular.json`).
- `npm run sonar` — cobertura + análisis de SonarQube; termina con error si el Quality Gate no pasa (ver "Calidad con SonarQube").
- No hay ESLint configurado. Formateo con Prettier (`npx prettier --write .`); config en `.prettierrc` (100 cols, comillas simples, parser `angular` para `.html`).
- No hay e2e configurado.

## Calidad con SonarQube

El proyecto se mantiene con **0 issues y todas las calificaciones en A** (Security, Reliability, Maintainability). Antes de dar por terminado un cambio de código: `npm run sonar`, y corregir lo que aparezca.

- **Servidor**: SonarQube Community local en Docker, `http://localhost:10000`, proyecto `estevez-academy`. Como es local, el CI de GitHub no lo ejecuta: el análisis se corre a mano.
- **Token**: variable de entorno `SONAR_TOKEN`. Nunca en un archivo: el repo es público.
- **Configuración**: `sonar-project.properties`. Analiza `src`, `scripts` y `.github/workflows`; los `*.spec.ts` y `*.test.mjs` cuentan como pruebas.
- **Quality Gate** ("Sonar way"), sobre el código nuevo: 0 issues, cobertura ≥ 80 % y duplicación ≤ 3 %. Solo mira lo nuevo, así que además hay que revisar en el tablero que el total siga en 0.
- **Fuera de una métrica** (siguen analizándose en busca de issues): `scripts/` no cuenta para cobertura, porque no corre en Vitest; el contenido de los manuales no cuenta como duplicado, porque sus objetos repiten la forma a propósito.
- **Excepciones** (`sonar.issue.ignore.multicriteria`): una regla en un archivo, con su motivo escrito al lado. Solo para falsos positivos o código sin alternativa; no usar `// NOSONAR` ni marcar issues a mano en el tablero, porque no queda en el repo.
- **Cobertura**: se mantiene en 90 % o más en el tablero. Un componente nuevo lleva su `*.spec.ts` al lado, probando lo que hace el lector (clic, teclado, qué se muestra), no solo que se cree. `app.spec.ts` abre cada tipo de página con las rutas y el contenido reales; las demás pruebas de páginas usan productos inventados. jsdom no mide ni anima: `ResizeObserver`, `matchMedia`, `scrollTo` y los tamaños se simulan en la prueba.
- `@vitest/coverage-v8` debe tener la **misma versión** que `vitest`: se actualizan juntos.

Para no reintroducir issues:

- HTML dinámico: devolver un `string` y enlazarlo con `[innerHTML]`, que Angular sanitiza. **No usar `bypassSecurityTrustHtml`**. El sanitizador quita `style`, `id`, `data-*` y `<svg>`: si hace falta alguno, usar plantilla. El texto se escapa con `escapeHtml`.
- Sin ternarios anidados y con complejidad cognitiva ≤ 15 por función: extraer funciones con nombre.
- `replaceAll` para textos fijos, `.at(-1)`, `Number.parseFloat`, `String.raw` en expresiones regulares con `\`, y `reduce` con valor inicial.
- Etiquetas nativas antes que `role` (`<section>`, `<fieldset>`). Un `<fieldset>` necesita `min-w-0` para comportarse como un `<div>`.
- `scripts/capture/mask.mjs` es la barrera de privacidad de las capturas: `collectPeople`, `maskInPage` y `findRealData` corren **dentro del navegador** (igual que `collectVigiliner`), así que solo pueden usar su argumento y sus propias funciones internas. Cualquier cambio ahí se compara contra la versión anterior con datos inventados antes de capturar producción; `scripts/capture/mask.test.mjs` las corre en una página simulada (jsdom) igual que Playwright.

## Arquitectura de la Academy (esta app)

- Angular 21, standalone components + signals, Tailwind CSS 4, Vitest para unit tests (sin e2e configurado).
- Sin librería de estado externa — todo con signals/computed nativos.
- El contenido (docs, manuales) está **hardcodeado** en TypeScript, un archivo por módulo en `src/app/features/products/data/content/`; `products.service.ts` los reúne en `PRODUCTS` y define las familias. No viene de un backend/API.
- Deploy a GitHub Pages vía GitHub Actions (`.github/workflows/deploy.yml`), en push a `main`.
- Estructura de `src/app/`:
  - `core/layout`: shell de la app (`shell.ts`), header, sidebar (`sidebar.service.ts`, dinámico por ruta; incluye el footer) y breadcrumbs.
  - `core/routing`: `MainContentViewportScroller` — el shell usa `<main id="main-content">` como único contenedor con scroll (header/sidebar/footer quedan fijos), así que reemplaza el `ViewportScroller` por defecto de Angular (que scrollea `window`) para que el scroll-a-anchor y la restauración de posición apunten a ese contenedor. Si un anchor/fragment no scrollea, es la primera sospecha.
  - `core/search`: búsqueda cliente-side sobre el contenido de docs/manuales (`search.service.ts`).
  - `features/home`: landing con listado de productos.
  - `features/products`: listado, detalle (docs funcional/técnica) y manual por rol (`product-manual`, lazy-loaded). Las rutas de detalle/manual viven bajo `:slug` como hijas (`products.routes.ts`), con `data: { breadcrumb }` / `data: { breadcrumbParam }` para alimentar el breadcrumb (ver abajo).
  - `shared`: componentes UI reutilizables, modelos, pipes, utils.
- Esta app en sí no tiene auth/roles — es contenido estático accesible a cualquier visitante (los roles descritos en el contenido son los de los productos documentados — Vigiliner, Odoo ERP —, no de la Academy).

### Principio recurrente: contenido primero, UI derivada

Los archivos de `data/content/`, reunidos en `products.service.ts`, son la única fuente de verdad del contenido. Sidebar, búsqueda y breadcrumbs se **derivan** de ahí — agregar un producto o una sección nueva no requiere tocar ninguno de los tres:

- **Sidebar** (`features/products/data/product-sidebar.ts`): `buildProductSidebarItems(product)` arma los grupos (Conoce el módulo / Información técnica / Manual de usuario) a partir de las secciones del producto. `SidebarService` (`core/layout/sidebar/sidebar.service.ts`) guarda esos items más el fragmento activo; `section-scroll-spy.ts` observa qué sección está en viewport (`IntersectionObserver`) y actualiza ese fragmento activo mientras se hace scroll.
- **Búsqueda** (`core/search/search.service.ts`): indexa reactivamente `productsService.allProducts()` en un `computed()` — no hay paso de build/reindex.
- **Breadcrumbs** (`core/layout/breadcrumbs/breadcrumb.service.ts`): combina dos fuentes reactivas, ninguna hardcodeada por página:
  1. El árbol de rutas activas, leyendo `routeConfig.data.breadcrumb` (label fijo) o `routeConfig.data.breadcrumbParam` (nombre de param a resolver contra `ProductsService`, p.ej. el slug del producto). Usa `routeConfig.data` (no `snapshot.data`) porque `paramsInheritanceStrategy: 'always'` (en `app.config.ts`) hace que `data` se herede a las rutas hijas, y usar `snapshot.data` duplicaría crumbs.
  2. El fragmento activo de `SidebarService` — agrega los niveles de sección/subsección mientras se hace scroll, sin que sean rutas propias.
     El componente (`breadcrumbs.ts`) además oculta la barra dinámicamente cuando el contenido ya no cabe en una sola línea (mide con `ResizeObserver` + listener de `window:resize`, comparando `offsetTop` de cada crumb), en vez de usar un breakpoint fijo.

### Herramientas para el lector

- **Escenario de las prácticas** (`shared/ui/practice-stage`): las cinco «Practica sin riesgo» son una tarjeta corta en el manual que crece hasta una ventana (`<dialog>`) con todo a la vista: escena y misión a un lado, controles al otro y la respuesta siempre abajo. La práctica solo proyecta su escena (dos veces: `preview` y `scene`) y sus controles (`panel`); el título, los momentos, el final, reiniciar y el tema los pone el escenario. Cerrar conserva el avance. Lo que todas hacen igual (tropiezos, respuesta, foco, momentos en orden) está en `practice-story.ts`: una práctica nueva extiende `StepByStepStory`, o `PracticeStory` si sus momentos no van uno tras otro. Botones y campos: `practice-ui.ts`; el color de cada una: `--practice` y `--practice-ring` en `styles.css`. Las escenas son de día en claro y de noche en oscuro: las SVG con variables en sus propios `styles` (`:host-context(.dark)`) y la ciudad con `CityScene.setLight`. En las pruebas, buscar los botones dentro de `dialog`.
- **Velocidad**: tras la primera página, las demás se descargan en segundo plano (`withPreloading`); las prácticas solo al acercarse (`@defer`). No importar `@angular/forms` en el shell: por una sola caja de texto pesaba 20 kB en cada visita. El shell y las rutas se importan directo (no con `import()`): se necesitan siempre, y así todo baja a la vez y no en cadena. Nada debe empujar la página al cargar: lo que se mide después de dibujar arranca en su forma más común y la letra de respaldo mide lo mismo que la real (`styles.css`).
- **Glosario** (`shared/content/glossary.ts`): una lista por familia, porque la misma palabra cambia de sentido («requisición» es contratar en Odoo y comprar una pieza en Vigiliner). La página dice cuál usar con `GlossaryScope`.
- **Mapa de práctica** (`shared/ui/fleet-practice`): simulador de las acciones remotas de Vigiliner, sin conexión a nada: `practice-shift.ts` tiene los momentos del turno y sus textos, `fleet-practice` las reglas y `city-scene.ts` solo dibuja (canvas, oculto a lectores de pantalla porque la lista de unidades dice lo mismo). Se agrega a un paso con `practice: 'fleet-map'` y se descarga aparte (`@defer`); por eso las pruebas que crean `ManualStepList` llaman a `compileComponents()`.
- **Práctica del taller** (`shared/ui/workshop-practice`, `practice: 'workshop'`): una orden de trabajo de principio a fin. `workshop-day.ts` tiene los momentos, los botones de cada estado y los textos; `workshop-practice` las reglas y `workshop-scene.ts` solo dibuja (SVG).
- **Práctica de la póliza** (`shared/ui/policy-practice`, `practice: 'policy'`): renovar el seguro de una unidad antes de que venza. `policy-week.ts` tiene los momentos, los datos del papel y los textos; `policy-practice` las reglas y `policy-scene.ts` solo dibuja (SVG).
- **Práctica del combustible** (`shared/ui/fuel-practice`, `practice: 'fuel'`): encontrar los litros que los kilómetros no explican. `fuel-case.ts` tiene los momentos, las cargas y los textos; `fuel-practice` las reglas y `fuel-scene.ts` solo dibuja (SVG).
- **Práctica de los accesos** (`shared/ui/access-practice`, `practice: 'access'`): dar a una persona solo lo que necesita ver, de la invitación a su último día. `access-case.ts` tiene los momentos, las reglas de qué se ve y los textos; `access-practice` las reglas y `access-scene.ts` solo dibuja (SVG).
- **Copiar enlace** (`shared/ui/copy-link`): botón junto a cada sección, rol, paso y guía; copia la URL con su `#ancla`. Los pasos de cada rol tienen ancla propia (`rol-<id>-<titulo>`).
- **Vista previa al compartir**: etiquetas Open Graph fijas en `src/index.html` (las apps de mensajería no ejecutan la SPA). La imagen `public/og-image.png` se regenera con `node scripts/og-image.mjs`.
- **Imprimir o guardar PDF**: botón en cada manual que carga todas las capturas y abre el diálogo. Los estilos `print:` ocultan el shell; en `styles.css` el tema oscuro y la variante `dark:` son solo de pantalla, así que el papel siempre sale en claro.
- **Celebración** (`features/products/module-celebration.ts`): aparece solo cuando el lector termina todas las secciones del módulo (el progreso de `ReadingProgressService`) y propone el siguiente módulo.
- **Buscador**: con la caja vacía sugiere las búsquedas recientes (`localStorage`) y las guías populares.
- **«¿Qué necesitas hacer?»** (`features/home/task-finder.ts`): una sola línea en el inicio. La cinta (`popular-marquee.ts`) pasa las tareas con `featuredLabel` y la del centro crece y se ilumina (animación CSS ligada al scroll, sin script); al decir «¿Quién eres?» quedan solo las tres tareas de esa persona, quietas. Quiénes y cuáles: `features/home/readers.ts` (nombres cortos, que quepan en una línea). Al publicar un módulo, revisar si trae una tarea para alguien; una prueba comprueba que cada tarea lleve a una guía que existe. **El inicio no tiene scroll en computadora**, ni en una laptop con 585 px de alto útil: comprobarlo al tocarlo.
- **Nombres para el lector**: «Conoce el módulo» (`functionalDocs`), «Información técnica» (`technicalDocs`) y «Qué puede hacer cada quien» (la matriz). Las tarjetas abren el manual; «Conócelo» es el enlace secundario.
- **"¿Cuál es tu rol?"** (`features/products/data/my-role.service.ts`): con un rol elegido, el manual y su sidebar muestran solo la matriz, lo común, ese rol y sus guías (`role-guides.ts` decide cuáles, leyendo `role` de cada guía); «Ver todo» lo devuelve completo. Un enlace a algo de otro rol abre el manual completo, para que nunca lleve a nada (`onlyRole`). `?rol=<id>` en la dirección elige el rol al llegar (lo usa el botón «Manual» de Vigiliner); «Copiar enlace» lo quita, porque quien lo reciba puede tener otro rol. El rol se marca además en la portada, en su sección, en el sidebar (`SidebarItem.tag`) y en la matriz (`[mine]`), y pasa a los módulos con un rol del mismo nombre.
- **Título de la pestaña**: `BreadcrumbService.pageTitle`, derivado de la ruta como los breadcrumbs.

### Theming (claro/oscuro)

La plataforma tiene un toggle de tema claro/oscuro global (icono en el navbar, siempre visible). Implementación:

- `core/theme/theme.service.ts` (`ThemeService`, `providedIn: 'root'`) es la única fuente de verdad del tema: signal `theme`, `toggle()`/`setTheme()`, persiste en `localStorage` y aplica la clase `dark` en `<html>` vía `effect()`. Todos los colores cambian en el mismo instante (clase `theme-changing`, que apaga las transiciones) y el tema nuevo se arma en triángulos, como el logo, desde el botón y con un borde azul de la marca (`theme-mosaic.ts`, View Transitions). Con movimiento reducido, o en un navegador sin View Transitions, cambia al instante. No agregar transiciones de color generales (`body *`): hacen parpadear los textos al cambiar de tema.
- `shared/ui/theme-toggle/theme-toggle.ts` es el botón reutilizable — solo llama a `themeService.toggle()`, no mantiene estado propio.
- Los colores están centralizados como **CSS custom properties** en `src/styles.css` (bloque `@theme` + overrides en `.dark`), no como pares `clase dark:clase` repetidos por componente. Al escribir templates, usar las clases semánticas en vez de grises/azules crudos de Tailwind:
  - `bg-canvas` — fondo general de la app (fuera de tarjetas/paneles)
  - `bg-surface` / `bg-surface-alt` / `bg-surface-hover` — fondo de tarjetas, header, sidebar, dropdowns / paneles e inputs / hover de filas y botones
  - `border-border` / `border-border-subtle` — bordes por defecto / divisores sutiles
  - `text-heading` / `text-body` / `text-muted` / `text-subtle` / `text-faint` — jerarquía de texto, de más a menos prominente
  - `text-accent` / `bg-accent-muted` — links y estado activo / fondo de item activo
  - `from-(--family-from) to-(--family-to)` — colores de la familia del producto (iconos y recorrido); el elemento que los usa, o uno que lo contenga, lleva `[attr.data-family]`. Se definen en `styles.css`.
  - Los colores semánticos por tipo (verde/ámbar/azul/morado) sí usan `dark:` explícito, porque no son neutros de la interfaz: badges de estado (`product.model.ts`), avisos (`doc-content.ts`), matriz de capacidades y resaltado de búsqueda (`highlight.pipe.ts`), entre otros. No hace falta tokenizarlos.
  - Un componente nuevo que use estas clases semánticas ya soporta ambos temas automáticamente, sin necesitar `dark:` en el template.

Este proyecto no está documentado de forma general en ningún otro lado (el `README.md` es el boilerplate por defecto de Angular CLI), así que esta sección es la fuente de verdad para orientarse rápido.

---

You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Omit `standalone: true` from Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator, not in `@HostBinding` or `@HostListener`
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- The app passes all AXE checks.
- The app meets all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Set `changeDetection: ChangeDetectionStrategy.OnPush` in `@Component` decorator
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Use `class` bindings instead of `ngClass`
- Use `style` bindings instead of `ngStyle`
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Change signals with `update` or `set`

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection
