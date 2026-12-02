import { Pipe, PipeTransform, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';

const MIN_TERM_LENGTH = 2;
const MARK_CLASS = 'rounded-sm bg-amber-200 px-0.5 text-inherit dark:bg-amber-700/60';

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
 * `value` is HTML-escaped first, so this is safe to bind via [innerHTML].
 */
@Pipe({ name: 'highlight' })
export class HighlightPipe implements PipeTransform {
  private readonly sanitizer = inject(DomSanitizer);

  transform(value: string | null | undefined, term: string | null | undefined): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(highlightEscaped(escapeHtml(value ?? ''), term));
  }
}
