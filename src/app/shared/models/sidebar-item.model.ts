export type SidebarIcon = 'package' | 'book-open' | 'code' | 'users';

export interface SidebarItem {
  readonly label: string;
  readonly routerLink?: readonly string[];
  readonly fragment?: string;
  readonly icon?: SidebarIcon;
  readonly children?: readonly SidebarItem[];
  /** Renders the group header as a collapse/expand toggle (collapsed by default) instead of a static label. */
  readonly collapsible?: boolean;
}
