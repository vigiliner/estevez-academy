import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { SearchService } from '../../../core/search/search.service';
import type { Callout, CalloutKind, DocTable, FormField } from '../../models/product.model';
import { DocTableView } from '../doc-table/doc-table';
import { renderRichText } from '../../pipes/rich-text.pipe';
import type { GlossaryEntry } from '../../content/glossary';
import { GlossaryScope } from '../../content/glossary-scope';

interface CalloutStyle {
  readonly label: string;
  readonly box: string;
  readonly tile: string;
  readonly icon: string;
}

type BoxKind = CalloutKind | 'rule';

/** One look per kind of box: its own tint, icon and plain-language label. */
const CALLOUT_STYLES: Record<BoxKind, CalloutStyle> = {
  tip: {
    label: 'Consejo',
    box: 'bg-sky-50 ring-sky-200 dark:bg-sky-950/40 dark:ring-sky-900',
    tile: 'bg-sky-100 text-sky-700 dark:bg-sky-900/60 dark:text-sky-300',
    icon: 'M12 18v-5.25m0 0a6.01 6.01 0 0 0 1.5-.189m-1.5.189a6.01 6.01 0 0 1-1.5-.189m3.75 7.478a12.06 12.06 0 0 1-4.5 0m3.75 2.383a14.406 14.406 0 0 1-3 0M14.25 18v-.192c0-.983.658-1.823 1.508-2.316a7.5 7.5 0 1 0-7.517 0c.85.493 1.509 1.333 1.509 2.316V18',
  },
  warning: {
    label: 'Ojo',
    box: 'bg-amber-50 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900',
    tile: 'bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300',
    icon: 'M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z',
  },
  example: {
    label: 'Por ejemplo',
    box: 'bg-violet-50 ring-violet-200 dark:bg-violet-950/40 dark:ring-violet-900',
    tile: 'bg-violet-100 text-violet-700 dark:bg-violet-900/60 dark:text-violet-300',
    icon: 'M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z',
  },
  rule: {
    label: 'Reglas de negocio',
    box: 'bg-surface-alt ring-border',
    tile: 'bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300',
    icon: 'M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z',
  },
};

/**
 * The reading body of a doc section or manual step, in "lectura fácil" order: the one-line
 * summary, the explanation, its list (with "term:" leads in bold), the form's fields, and the
 * highlighted boxes — examples, tips, warnings and business rules. Glossary words get their
 * definition on hover everywhere. Every block is optional.
 */
@Component({
  selector: 'app-doc-content',
  imports: [NgTemplateOutlet, DocTableView],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <ng-template #box let-kind="kind" let-texts="texts">
      <div
        role="note"
        class="mt-4 flex gap-3 rounded-xl p-4 ring-1"
        [class]="styleOf(kind).box"
        [attr.aria-label]="styleOf(kind).label"
      >
        <span
          class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
          [class]="styleOf(kind).tile"
          aria-hidden="true"
        >
          <svg
            class="h-[18px] w-[18px]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
          >
            <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="styleOf(kind).icon" />
          </svg>
        </span>
        <div class="min-w-0 flex-1 pt-1">
          <p class="text-sm font-semibold text-heading">{{ styleOf(kind).label }}</p>
          @if (texts.length === 1) {
            <p class="mt-1 text-[15px] leading-relaxed text-body" [innerHTML]="texts[0]"></p>
          } @else {
            <ul
              class="mt-1 list-disc space-y-1.5 pl-5 text-[15px] leading-relaxed text-body marker:text-faint"
            >
              @for (text of texts; track $index) {
                <li [innerHTML]="text"></li>
              }
            </ul>
          }
        </div>
      </div>
    </ng-template>

    @let rendered = html();
    @if (rendered.summary) {
      <p
        class="mt-3 text-[17px] leading-relaxed font-medium text-heading xl:text-lg"
        [innerHTML]="rendered.summary"
      ></p>
    }
    @for (paragraph of rendered.paragraphs; track $index) {
      <p class="mt-3 leading-7 text-body xl:text-[17px] xl:leading-8" [innerHTML]="paragraph"></p>
    }
    @if (rendered.items.length) {
      <ul class="mt-3 space-y-2 leading-7 text-body xl:text-[17px] xl:leading-8">
        @for (item of rendered.items; track $index) {
          <li
            class="relative pl-5 before:absolute before:top-[0.7em] before:left-1 before:h-1.5 before:w-1.5 before:rounded-full before:bg-faint"
          >
            <span [innerHTML]="item"></span>
          </li>
        }
      </ul>
    }

    @if (fields().length) {
      <!-- Scrolls sideways on a phone: focusable and named, so it can be read with the keyboard -->
      <div
        class="relative mt-5 overflow-x-auto rounded-xl ring-1 ring-border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        tabindex="0"
        role="group"
        [attr.aria-label]="
          fieldsLabel() ? 'Campos del formulario: ' + fieldsLabel() : 'Campos del formulario'
        "
      >
        <table class="w-full min-w-[34rem] text-left text-sm">
          <caption class="sr-only">
            Campos del formulario
          </caption>
          <thead class="bg-surface-alt text-xs font-semibold text-muted">
            <tr>
              <th scope="col" class="px-4 py-2.5">Campo</th>
              <th scope="col" class="px-4 py-2.5">Qué poner</th>
              <th scope="col" class="px-4 py-2.5 text-right">¿Obligatorio?</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-border-subtle bg-surface">
            @for (field of fields(); track field.name) {
              <tr class="transition-colors duration-150 hover:bg-surface-hover">
                <th
                  scope="row"
                  class="px-4 py-3 align-top font-semibold whitespace-nowrap text-heading"
                >
                  {{ field.name }}
                </th>
                <td
                  class="px-4 py-3 align-top leading-relaxed text-body"
                  [innerHTML]="rendered.fields[$index]"
                ></td>
                <td class="px-4 py-3 text-right align-top whitespace-nowrap">
                  @if (field.required) {
                    <span
                      class="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-900"
                    >
                      <span class="h-1.5 w-1.5 rounded-full bg-rose-500" aria-hidden="true"></span>
                      Sí
                    </span>
                  } @else {
                    <span class="text-xs text-muted">Opcional</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    @for (table of tables(); track table.title) {
      <app-doc-table [table]="table" />
    }

    @for (callout of callouts(); track $index) {
      <ng-container
        [ngTemplateOutlet]="box"
        [ngTemplateOutletContext]="{ kind: callout.kind, texts: [rendered.callouts[$index]] }"
      />
    }
    @if (rendered.rules.length) {
      <ng-container
        [ngTemplateOutlet]="box"
        [ngTemplateOutletContext]="{ kind: 'rule', texts: rendered.rules }"
      />
    }
  `,
})
export class DocContent {
  readonly summary = input<string | undefined>();
  readonly paragraphs = input<readonly string[]>([]);
  readonly items = input<readonly string[]>([]);
  readonly fields = input<readonly FormField[]>([]);
  /** Title of the step or section that owns the fields: names its table, unique on the page. */
  readonly fieldsLabel = input<string>();
  /** Reference tables (states of a workflow, comparison between types…), after the fields. */
  readonly tables = input<readonly DocTable[]>([]);
  readonly callouts = input<readonly Callout[]>([]);
  /** Business rules: system behaviour that is not obvious, listed in their own box. */
  readonly rules = input<readonly string[]>([]);

  private readonly searchTerm = inject(SearchService).activeTerm;
  private readonly glossary = inject(GlossaryScope, { optional: true });

  /**
   * Every text of the block rendered in reading order with one shared glossary memory, so each
   * word gets its definition the first time it appears in the section and plain text after that.
   */
  protected readonly html = computed(() => {
    const term = this.searchTerm();
    const family = this.glossary?.glossaryFamily();
    const seen = new Set<GlossaryEntry>();
    const render = (text: string, lead = false): string =>
      renderRichText(text, term, { seen, family, lead });
    const summary = this.summary();
    return {
      summary: summary ? render(summary) : null,
      paragraphs: this.paragraphs().map((text) => render(text)),
      items: this.items().map((text) => render(text, true)),
      fields: this.fields().map((field) => render(field.what)),
      callouts: this.callouts().map((callout) => render(callout.text)),
      rules: this.rules().map((text) => render(text)),
    };
  });

  protected styleOf(kind: BoxKind): CalloutStyle {
    return CALLOUT_STYLES[kind];
  }
}
