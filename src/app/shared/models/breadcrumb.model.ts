export interface Breadcrumb {
  readonly label: string;
  readonly routerLink?: readonly string[];
  readonly fragment?: string;
  /** A section of the page being read, not a page. */
  readonly section?: boolean;
}
