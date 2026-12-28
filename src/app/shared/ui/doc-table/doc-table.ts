import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SearchService } from '../../../core/search/search.service';
import type { DocTable, DocTableTone } from '../../models/product.model';
import { renderRichText } from '../../pipes/rich-text.pipe';
import type { GlossaryEntry } from '../../content/glossary';
import { GlossaryScope } from '../../content/glossary-scope';

/** Chip + dot colours per tone, in the same style as the "¿Obligatorio?" chips of the fields table. */
const TONE_CLASSES: Record<DocTableTone, { readonly chip: string; readonly dot: string }> = {
  info: {
    chip: 'bg-sky-50 text-sky-800 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-900',
    dot: 'bg-sky-500',
  },
  warning: {
    chip: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-900',
    dot: 'bg-amber-500',
  },
  success: {
    chip: 'bg-green-50 text-green-800 ring-green-200 dark:bg-green-950/50 dark:text-green-300 dark:ring-green-900',
    dot: 'bg-green-500',
  },
  danger: {
    chip: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-900',
    dot: 'bg-rose-500',
  },
  neutral: {
    chip: 'bg-surface-alt text-body ring-border',
    dot: 'bg-gray-400 dark:bg-gray-500',
  },
};

/**
 * A reference table inside a doc section or manual step: a workflow's states, a comparison
 * between types, etc. Same frame as the "Campos del formulario" table. The first column names
 * each row (row header, kept visible while scrolling sideways on small screens) and, when the row
 * has a `tone`, shows as a coloured status chip so it can be matched with the screenshot.
 */
@Component({
  selector: 'app-doc-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block mt-5' },
  template: `
    @let t = table();
    <div
      class="overflow-x-auto rounded-xl ring-1 ring-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      tabindex="0"
      role="group"
      [attr.aria-label]="t.title"
    >
      <table class="w-full min-w-152 text-left text-sm">
        <caption
          class="border-b border-border-subtle bg-surface px-4 py-3 text-left text-[15px] font-semibold text-heading"
        >
          {{
            t.title
          }}
        </caption>
        <thead class="bg-surface-alt text-xs font-semibold text-muted">
          <tr>
            @for (column of t.columns; track $index) {
              <th
                scope="col"
                class="px-4 py-2.5"
                [class]="$first ? 'sticky left-0 z-10 bg-surface-alt' : ''"
              >
                {{ column }}
              </th>
            }
          </tr>
        </thead>
        <tbody class="divide-y divide-border-subtle bg-surface">
          @for (row of t.rows; track $index; let r = $index) {
            <tr class="transition-colors duration-150 hover:bg-surface-hover">
              @for (cell of cells()[r]; track $index) {
                @if ($first) {
                  <th
                    scope="row"
                    class="sticky left-0 z-10 px-4 py-3 align-top font-semibold text-heading"
                  >
                    @if (row.tone) {
                      <span
                        class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ring-1"
                        [class]="toneOf(row.tone).chip"
                      >
                        <span
                          class="h-1.5 w-1.5 rounded-full"
                          [class]="toneOf(row.tone).dot"
                          aria-hidden="true"
                        ></span>
                        <span [innerHTML]="cell"></span>
                      </span>
                    } @else {
                      <span [innerHTML]="cell"></span>
                    }
                  </th>
                } @else {
                  <td
                    class="px-4 py-3 align-top leading-relaxed text-body"
                    [attr.data-label]="t.columns[$index]"
                    [innerHTML]="cell"
                  ></td>
                }
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    /* The sticky row header needs an opaque background that follows the row's hover colour. */
    tbody tr th {
      background-color: var(--color-surface);
    }
    tbody tr:hover th {
      background-color: var(--color-surface-hover);
    }

    /*
     * Phones: each row becomes a card (row name on top, then every column with its own label),
     * so a 6-column comparison reads top to bottom instead of scrolling sideways. The header row
     * stays in the DOM, only visually hidden, for screen readers.
     */
    @media (max-width: 639px) {
      table {
        min-width: 0;
      }
      thead {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
      }
      tbody tr {
        display: block;
        padding: 0.875rem 1rem;
      }
      tbody th,
      tbody td {
        display: block;
        position: static;
        padding: 0;
        background: transparent !important;
      }
      tbody th {
        margin-bottom: 0.375rem;
      }
      tbody td {
        padding-top: 0.375rem;
      }
      tbody td::before {
        content: attr(data-label);
        display: block;
        margin-bottom: 0.0625rem;
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--color-muted);
      }
    }
  `,
})
export class DocTableView {
  readonly table = input.required<DocTable>();

  private readonly searchTerm = inject(SearchService).activeTerm;
  private readonly glossary = inject(GlossaryScope, { optional: true });

  /** Every cell as rich text (glossary + search highlight), one shared glossary memory per table. */
  protected readonly cells = computed<string[][]>(() => {
    const term = this.searchTerm();
    const family = this.glossary?.glossaryFamily();
    const seen = new Set<GlossaryEntry>();
    return this.table().rows.map((row) =>
      row.cells.map((text) => renderRichText(text, term, { seen, family })),
    );
  });

  protected toneOf(tone: DocTableTone) {
    return TONE_CLASSES[tone];
  }
}
