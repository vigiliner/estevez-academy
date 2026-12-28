import { Pipe, PipeTransform } from '@angular/core';
import { GLOSSARIES, GlossaryEntry, GlossaryFamily } from '../content/glossary';
import { escapeHtml, highlightEscaped } from './highlight.pipe';

/** A list item reads as "term: explanation" when the part before the colon is this short. */
const MAX_LEAD_LENGTH = 60;

interface GlossaryMatcher {
  readonly pattern: RegExp;
  readonly byWord: ReadonlyMap<string, GlossaryEntry>;
}

function buildMatcher(entries: readonly GlossaryEntry[]): GlossaryMatcher {
  const byWord = new Map<string, GlossaryEntry>();
  for (const entry of entries) {
    for (const word of [entry.term, ...(entry.aliases ?? [])]) {
      byWord.set(word.toLocaleLowerCase('es'), entry);
    }
  }
  // Longest first, so "Requisición de Personal" wins over "Requisición".
  const words = [...byWord.keys()].sort((a, b) => b.length - a.length);
  const alternation = words
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`))
    .join('|');
  // Whole words only: no letter (accents included) right before or after the match.
  return {
    pattern: new RegExp(String.raw`(?<![\p{L}\p{N}])(${alternation})(?![\p{L}\p{N}])`, 'giu'),
    byWord,
  };
}

const MATCHERS: Record<GlossaryFamily, GlossaryMatcher> = {
  'odoo-erp': buildMatcher(GLOSSARIES['odoo-erp']),
  vigiliner: buildMatcher(GLOSSARIES.vigiliner),
};

function matcherOf(family: string | undefined): GlossaryMatcher {
  return family === 'vigiliner' ? MATCHERS.vigiliner : MATCHERS['odoo-erp'];
}

export interface RichTextOptions {
  /** Bold the "term:" prefix of a list item. */
  readonly lead?: boolean;
  /** Whose words to explain: the same word can mean something else in another product. */
  readonly family?: string;
  /**
   * Glossary words already explained in the same block. Share one set across a section's texts so
   * each word gets its definition once per section, not once per paragraph or list item.
   */
  readonly seen?: Set<GlossaryEntry>;
}

/**
 * Doc/manual text as HTML for [innerHTML]: escaped, with the search term highlighted (like
 * `highlight`), glossary words turned into hover/focus definitions and — with `lead` — a list
 * item's "term:" prefix in bold.
 */
export function renderRichText(
  value: string | null | undefined,
  searchTerm: string | null | undefined,
  options: RichTextOptions = {},
): string {
  const text = value ?? '';
  const seen = options.seen ?? new Set<GlossaryEntry>();
  const matcher = matcherOf(options.family);
  const render = (part: string) =>
    renderBold(part, (plain) => renderGlossary(plain, searchTerm, seen, matcher));
  const lead = options.lead ? splitLead(text) : null;
  return lead
    ? `<strong class="font-semibold text-heading">${render(lead.term)}</strong>: ${render(lead.rest)}`
    : render(text);
}

/** `**words**` in the content: the names of buttons, menus and fields, in bold. */
const BOLD = /\*\*(.+?)\*\*/g;

/** Renders `text` with `render`, wrapping each `**…**` span in bold (the markers are dropped). */
function renderBold(text: string, render: (plain: string) => string): string {
  let html = '';
  let last = 0;
  for (const match of text.matchAll(BOLD)) {
    html += render(text.slice(last, match.index));
    html += `<strong class="font-semibold text-heading">${render(match[1])}</strong>`;
    last = match.index + match[0].length;
  }
  return html + render(text.slice(last));
}

function renderGlossary(
  text: string,
  searchTerm: string | null | undefined,
  seen: Set<GlossaryEntry>,
  matcher: GlossaryMatcher,
): string {
  let html = '';
  let last = 0;
  for (const match of text.matchAll(matcher.pattern)) {
    const entry = matcher.byWord.get(match[0].toLocaleLowerCase('es'));
    if (!entry || seen.has(entry)) {
      continue;
    }
    seen.add(entry);
    html += highlightEscaped(escapeHtml(text.slice(last, match.index)), searchTerm);
    html +=
      `<span class="glossary-term" tabindex="0">${highlightEscaped(escapeHtml(match[0]), searchTerm)}` +
      `<span class="glossary-tip" role="tooltip"><strong>${escapeHtml(entry.term)}:</strong> ` +
      `${escapeHtml(entry.definition)}</span></span>`;
    last = match.index + match[0].length;
  }
  return html + highlightEscaped(escapeHtml(text.slice(last)), searchTerm);
}

/** `renderRichText` as a pipe, for a single standalone text (each word explained once in it). */
@Pipe({ name: 'richText' })
export class RichTextPipe implements PipeTransform {
  transform(
    value: string | null | undefined,
    searchTerm: string | null | undefined,
    options: { lead?: boolean } = {},
  ): string {
    return renderRichText(value, searchTerm, options);
  }
}

/** "hr.job: puesto publicable…" → { term: 'hr.job', rest: 'puesto publicable…' }. */
export function splitLead(text: string): { term: string; rest: string } | null {
  const index = text.indexOf(': ');
  if (index <= 0 || index > MAX_LEAD_LENGTH) {
    return null;
  }
  return { term: text.slice(0, index), rest: text.slice(index + 2) };
}
