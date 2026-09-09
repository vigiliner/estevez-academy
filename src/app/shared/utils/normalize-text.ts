const DIACRITICS_PATTERN = /[̀-ͯ]/g;

/** Lowercase, diacritic-insensitive form used for search matching (unlike `slugify`, keeps spaces/punctuation). */
export function normalizeText(value: string): string {
  return value.normalize('NFD').replace(DIACRITICS_PATTERN, '').toLowerCase();
}
