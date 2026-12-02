export type SidebarIcon = 'package' | 'book-open' | 'code' | 'users';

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
}
