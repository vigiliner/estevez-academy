export type SearchResultKind = 'functional' | 'technical' | 'manual';

export interface SearchResult {
  readonly id: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly kind: SearchResultKind;
  readonly sectionLabel: string;
  readonly title: string;
  readonly snippet: string;
  /**
   * Whole text of the section or step, normalized (lowercase, no accents), used only to match the
   * query. The snippet alone is cut at 140 characters, and matching on it hid everything below.
   */
  readonly searchText?: string;
  /** The same whole text as written (with accents), to show the passage that matched. */
  readonly fullText?: string;
  readonly route: readonly string[];
  readonly fragment: string;
}
