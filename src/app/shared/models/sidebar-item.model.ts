export type SidebarIcon =
  'package' | 'book-open' | 'code' | 'users' | 'academic-cap' | 'user' | 'bolt' | 'squares';

export interface SidebarItem {
  readonly label: string;
  readonly routerLink?: readonly string[];
  readonly fragment?: string;
  readonly icon?: SidebarIcon;
  readonly children?: readonly SidebarItem[];
  /** Renders the group header as a collapse/expand toggle (collapsed by default) instead of a static label. */
  readonly collapsible?: boolean;
  /** Second line under the label, e.g. what a product is ("Rastreo GPS de flotillas"). */
  readonly subtitle?: string;
  /** Square product icon (image path): a top-level link shows it in a tile instead of `icon`. */
  readonly iconUrl?: string;
  /** Section number shown before a group child, matching the numbered cards on the page. */
  readonly marker?: string;
  /** Small icon before a group child that has no number (a role, a guide…). */
  readonly glyph?: SidebarIcon;
  /** Small label shown above this child, opening a sub-list inside its group ("Guías paso a paso"). */
  readonly heading?: string;
  /** Short pill after the label, e.g. "Tu rol" on the reader's own role. */
  readonly tag?: string;
}

/** One stop of a family's journey in the sidebar's module switcher. */
export interface SidebarSwitcherItem {
  readonly label: string;
  readonly routerLink: readonly string[];
  readonly iconPath: string;
  readonly active: boolean;
}

/** Row of sibling modules (e.g. the four Odoo modules) to jump between them in one click. */
export interface SidebarSwitcher {
  readonly label: string;
  /** Family of the modules: gives the tiles its colors. */
  readonly familySlug?: string;
  readonly items: readonly SidebarSwitcherItem[];
}
