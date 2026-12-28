export type ProductStatus = 'disponible' | 'en-progreso' | 'proximamente';

export type StatusItemTone = 'done' | 'partial' | 'pending';

export interface StatusItem {
  readonly label: string;
  readonly text?: string;
  readonly tone: StatusItemTone;
}

/**
 * Plain-language blocks shared by doc sections and manual steps ("lectura fácil"): a one-line
 * summary on top, highlighted boxes and a table of the form's fields. All optional — a section
 * without them reads exactly as before.
 */
export interface EasyReading {
  /** "En pocas palabras": one plain sentence saying what this is for, shown large on top. */
  readonly summary?: string;
  /** Tips, warnings and worked examples, each in its own highlighted box. */
  readonly callouts?: readonly Callout[];
  /** The fields of the form this explains: what to put in each and whether it is required. */
  readonly fields?: readonly FormField[];
  /** Reference tables: a workflow's states, a comparison between types, etc. */
  readonly tables?: readonly DocTable[];
}

/**
 * Colour of a table row's first cell, shown as a status chip (like the state badges in Odoo):
 * info = in progress, warning = waiting for someone, success = done, danger = refused/blocked,
 * neutral = draft/cancelled.
 */
export type DocTableTone = 'info' | 'warning' | 'success' | 'danger' | 'neutral';

export interface DocTableRow {
  /** One text per column, in the same order as `DocTable.columns`. The first one names the row. */
  readonly cells: readonly string[];
  /** Turns the first cell into a coloured status chip. */
  readonly tone?: DocTableTone;
}

export interface DocTable {
  /** Visible title of the table, e.g. "Estados de una solicitud de vacaciones". */
  readonly title: string;
  readonly columns: readonly string[];
  readonly rows: readonly DocTableRow[];
}

/** tip = 💡 Consejo · warning = ⚠️ Ojo · example = 🧩 Por ejemplo (a short real-life story). */
export type CalloutKind = 'tip' | 'warning' | 'example';

export interface Callout {
  readonly kind: CalloutKind;
  readonly text: string;
}

export interface FormField {
  /** The field's label as it appears in the screen, e.g. "Tipo de Requisición". */
  readonly name: string;
  /** What to put there, in plain words. */
  readonly what: string;
  readonly required?: boolean;
}

export interface DocSection extends EasyReading {
  readonly title: string;
  readonly paragraphs?: readonly string[];
  readonly items?: readonly string[];
  readonly statusItems?: readonly StatusItem[];
  readonly screenshots?: readonly ManualScreenshot[];
}

export interface ManualScreenshot {
  readonly src: string;
  readonly width: number;
  readonly height: number;
  readonly alt: string;
  /**
   * true if a double-resolution copy exists next to `src` with `@2x` before the extension
   * (`01-mi-tiempo.webp` → `01-mi-tiempo@2x.webp`). Sharp screens download that one instead.
   * `width`/`height` always describe the 1x file.
   */
  readonly hiDpi?: boolean;
  /**
   * Numbered markers over the screenshot, pointing at what the step talks about ("① Tipo de
   * requisición"). Shown as pins on the image plus a legend below it; clicking one zooms there.
   */
  readonly markers?: readonly ScreenshotMarker[];
}

/**
 * A point of interest on a screenshot. `x`/`y` are percentages (0–100) of the image's width and
 * height, measured from its top-left corner, so they line up at any display size. Markers are
 * numbered in the order they are listed.
 */
export interface ScreenshotMarker {
  /** Center of what is pointed at, in % of the image width. */
  readonly x: number;
  /** Center of what is pointed at, in % of the image height. */
  readonly y: number;
  /**
   * Optional size of the area (button, field, card…) in % of the image. With it the marker frames
   * that area with an outline and puts its small number on the corner, outside, so the number never
   * covers the text it points at. Without it, only the small number is drawn at `x`/`y`.
   */
  readonly w?: number;
  readonly h?: number;
  readonly label: string;
}

/**
 * A screenshot picked from a specific group (a step's or section's own `screenshots`), so the
 * lightbox that opens from it only lets you page through that same group — not every image on
 * the page, which would mix screenshots from unrelated sections.
 */
export interface ScreenshotSelection {
  readonly screenshots: readonly ManualScreenshot[];
  readonly screenshot: ManualScreenshot;
}

export interface ManualStep extends EasyReading {
  readonly title: string;
  readonly description: readonly string[];
  readonly screenshots?: readonly ManualScreenshot[];
  /** Reglas de negocio o comportamientos no obvios de este módulo, resaltados aparte de la descripción. */
  readonly businessRules?: readonly string[];
  /** true si el módulo cambió recientemente y las capturas todavía no reflejan el estado exacto. */
  readonly pendingScreenshots?: boolean;
  /** Simulador que acompaña al paso: el lector lo intenta ahí antes que en el sistema real. */
  readonly practice?: 'fleet-map' | 'workshop' | 'policy' | 'fuel' | 'access';
}

export interface ManualRole {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly steps: readonly ManualStep[];
}

export interface ManualCapabilityRow {
  readonly capability: string;
  /** Un valor por cada entrada de `ManualOverview.roleColumns`, en el mismo orden. */
  readonly values: readonly string[];
}

export interface ManualOverview {
  readonly roleColumns: readonly string[];
  readonly rows: readonly ManualCapabilityRow[];
}

export interface ManualGuideStep {
  readonly title: string;
  readonly description: string;
  readonly screenshot?: ManualScreenshot;
}

export interface ManualGuide {
  readonly id: string;
  readonly title: string;
  /**
   * Si existe, la guía es una tarea frecuente: sale con este texto corto en la cinta del inicio y en
   * el buscador vacío. Las tareas de cada persona se eligen en `features/home/readers.ts`.
   */
  readonly featuredLabel?: string;
  /**
   * Para quién es: el nombre corto de un rol del manual, varios unidos con « y » o « / », o «Todos
   * los roles». Con un rol elegido, el manual solo muestra las guías de ese rol.
   */
  readonly role: string;
  readonly summary: string;
  readonly steps: readonly ManualGuideStep[];
}

/** Icono de un módulo dentro de su familia (ver `MODULE_ICON_PATHS`). */
export type ModuleIcon =
  | 'user-plus'
  | 'identification'
  | 'clock'
  | 'calendar'
  | 'map-pin'
  | 'wrench'
  | 'document'
  | 'fuel'
  | 'shield';

/** Un capítulo de la historia que cuenta la portada de la familia (ver `ProductFamily.cover`). */
export interface ModuleStory {
  /** Hora del día en la historia, p. ej. "11:20". */
  readonly time: string;
  readonly title: string;
  readonly text: string;
}

/**
 * Agrupa varios productos (módulos) bajo una sola tarjeta del catálogo, p. ej. "Odoo ERP", que
 * tiene un manual independiente por módulo. Su página (`/productos/<slug>`) lista los módulos.
 */
export interface ProductFamily {
  readonly slug: string;
  readonly name: string;
  readonly shortDescription: string;
  /** Texto corto bajo el título en la página de la familia (versión, plataforma…). */
  readonly tagline?: string;
  /** Título y texto del recorrido por los módulos en la página de la familia. */
  readonly journeyTitle?: string;
  readonly journeyIntro?: string;
  /** Cómo se llama el recorrido dentro de una frase: "Etapa 2 de 4 del …". */
  readonly journeyName?: string;
  /** Portada animada de la familia; sin ella, su página abre directo con las tarjetas. */
  readonly cover?: 'fleet';
  /** Color de marca (hex): filo de la tarjeta y acentos de la familia. */
  readonly brandColor?: string;
  /** Qué es, en pocas palabras, para el sidebar del inicio (p. ej. "Recursos Humanos"). */
  readonly kicker?: string;
  /** Icono cuadrado (sin texto) para espacios pequeños como el sidebar. */
  readonly iconUrl?: string;
  readonly logoUrl: string;
  readonly logoWidth: number;
  readonly logoHeight: number;
}

export interface Product {
  readonly slug: string;
  readonly name: string;
  readonly shortDescription: string;
  /** Si existe, el producto es un módulo de esa familia y el catálogo lo muestra dentro de ella. */
  readonly familySlug?: string;
  /** Nombre corto del módulo dentro de su familia (p. ej. "Empleados"). */
  readonly moduleName?: string;
  /** Resumen orientado al usuario, mostrado en la tarjeta del módulo dentro de la familia. */
  readonly moduleSummary?: string;
  readonly moduleIcon?: ModuleIcon;
  /** Color de marca (hex) de un producto suelto: filo de su tarjeta. */
  readonly brandColor?: string;
  /** Qué es, en pocas palabras, para el sidebar del inicio (p. ej. "Rastreo GPS de flotillas"). */
  readonly kicker?: string;
  /** Icono cuadrado (sin texto) para espacios pequeños como el sidebar. */
  readonly iconUrl?: string;
  /** Etapa del recorrido de su familia que cubre el módulo (p. ej. "Contratación"). */
  readonly moduleStage?: string;
  readonly moduleStory?: ModuleStory;
  readonly status: ProductStatus;
  readonly statusLabel?: string;
  readonly logoUrl?: string;
  readonly logoWidth?: number;
  readonly logoHeight?: number;
  readonly functionalDoc: readonly DocSection[];
  readonly technicalDoc: readonly DocSection[];
  readonly userManual: readonly ManualRole[];
  readonly manualOverview?: ManualOverview;
  /** Pasos válidos para cualquier rol autenticado (ej. "Mi perfil"), mostrados antes de las secciones por rol. */
  readonly manualCommonSteps?: readonly ManualStep[];
  /** Guías paso a paso de alta/registro (crear unidad, usuario, etc.), transversales a los roles. */
  readonly manualGuides?: readonly ManualGuide[];
}

/** Guía destacada lista para enlazar desde el inicio (derivada de `ManualGuide.featuredLabel`). */
export interface FeaturedGuide {
  readonly id: string;
  readonly label: string;
  readonly title: string;
  /** Nombre corto del producto o módulo, p. ej. "Reclutamiento". */
  readonly productLabel: string;
  readonly routerLink: readonly string[];
  readonly fragment: string;
  /** Trazo SVG del icono del módulo (módulos de una familia, ver `MODULE_ICON_PATHS`). */
  readonly iconPath?: string;
  /** Imagen del icono del producto, cuando no es un módulo con icono propio (p. ej. Vigiliner). */
  readonly iconUrl?: string;
  /** Familia del módulo: pone sus colores al icono. */
  readonly familySlug?: string;
}

/** Entrada de primer nivel del catálogo: un producto suelto o una familia con sus módulos. */
export type CatalogEntry =
  | { readonly kind: 'product'; readonly slug: string; readonly product: Product }
  | {
      readonly kind: 'family';
      readonly slug: string;
      readonly family: ProductFamily;
      readonly modules: readonly Product[];
    };

/** Paths SVG (Heroicons outline, 24×24) por icono de módulo. */
export const MODULE_ICON_PATHS: Record<ModuleIcon, string> = {
  'map-pin':
    'M15 10.5a3 3 0 11-6 0 3 3 0 016 0zM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z',
  wrench:
    'M21.75 6.75a4.5 4.5 0 01-4.884 4.484c-1.076-.091-2.264.071-2.95.904l-7.152 8.684a2.548 2.548 0 11-3.586-3.586l8.684-7.152c.833-.686.995-1.874.904-2.95a4.5 4.5 0 016.336-4.486l-3.276 3.276a3.004 3.004 0 002.25 2.25l3.276-3.276c.256.565.398 1.192.398 1.852zM4.867 19.125h.008v.008h-.008v-.008z',
  document:
    'M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z',
  fuel: 'M4.5 20.25v-15A1.5 1.5 0 016 3.75h6a1.5 1.5 0 011.5 1.5v15M3 20.25h12M7.5 6.75h3v3h-3v-3zM13.5 12H15a1.5 1.5 0 011.5 1.5v3a1.5 1.5 0 003 0V9l-3-3',
  shield:
    'M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z',
  'user-plus':
    'M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zM3 19.235v-.11a6.375 6.375 0 0112.75 0v.109A12.318 12.318 0 019.374 21c-2.331 0-4.512-.645-6.374-1.766z',
  identification:
    'M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z',
  clock: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z',
  calendar:
    'M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5m-9-6h.008v.008H12v-.008zM12 15h.008v.008H12V15zm0 2.25h.008v.008H12v-.008zM9.75 15h.008v.008H9.75V15zm0 2.25h.008v.008H9.75v-.008zM7.5 15h.008v.008H7.5V15zm0 2.25h.008v.008H7.5v-.008zm6.75-4.5h.008v.008h-.008v-.008zm0 2.25h.008v.008h-.008V15zm0 2.25h.008v.008h-.008v-.008zm2.25-4.5h.008v.008H16.5v-.008zm0 2.25h.008v.008H16.5V15z',
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  disponible: 'Disponible',
  'en-progreso': 'En progreso',
  proximamente: 'Próximamente',
};

export const PRODUCT_STATUS_BADGE_CLASSES: Record<ProductStatus, string> = {
  disponible: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
  'en-progreso': 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  proximamente: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export const STATUS_ITEM_LABELS: Record<StatusItemTone, string> = {
  done: 'Completo',
  partial: 'Parcial',
  pending: 'Pendiente',
};

export const STATUS_ITEM_BADGE_CLASSES: Record<StatusItemTone, string> = {
  done: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
  partial: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
  pending: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
};

export const STATUS_ITEM_DOT_CLASSES: Record<StatusItemTone, string> = {
  done: 'bg-green-500',
  partial: 'bg-amber-500',
  pending: 'bg-gray-400 dark:bg-gray-500',
};
