import { Pipe, PipeTransform } from '@angular/core';

const MIN_TERM_LENGTH = 2;
const MARK_CLASS = 'rounded-sm bg-amber-200 px-0.5 text-inherit dark:bg-amber-700/60';

export function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
}

/** Wraps every case-insensitive match of `term` in already-escaped text (no tags) with a `<mark>`. */
export function highlightEscaped(escapedValue: string, term: string | null | undefined): string {
  const trimmedTerm = term?.trim() ?? '';
  if (trimmedTerm.length < MIN_TERM_LENGTH) {
    return escapedValue;
  }
  const pattern = new RegExp(escapeRegExp(escapeHtml(trimmedTerm)), 'gi');
  return escapedValue.replace(pattern, (match) => `<mark class="${MARK_CLASS}">${match}</mark>`);
}

/**
 * Wraps every case-insensitive match of `term` inside `value` with a `<mark>`.
 * `value` is HTML-escaped first, and the result is plain HTML for [innerHTML]: Angular sanitizes
 * it there (it allows the tags and attributes used here, so nothing needs to be bypassed).
 */
@Pipe({ name: 'highlight' })
export class HighlightPipe implements PipeTransform {
  transform(value: string | null | undefined, term: string | null | undefined): string {
    return highlightEscaped(escapeHtml(value ?? ''), term);
  }
}
