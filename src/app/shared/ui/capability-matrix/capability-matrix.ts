import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  signal,
} from '@angular/core';
import type { ManualOverview } from '../../models/product.model';

export type CapabilityLevel = 'yes' | 'partial' | 'no';

export interface CapabilityValue {
  readonly level: CapabilityLevel;
  /** What is left once the yes/no is read: "(requisición aprobada)", "Solo el propio"… */
  readonly note: string;
}

/**
 * Reads a matrix cell written in plain words: "Sí" / "Sí (…)" → yes, "—" / "No (…)" → no, and
 * anything else ("Solo el propio", "Si no la solicitó", "Todos") → yes, with conditions.
 */
export function parseCapability(raw: string): CapabilityValue {
  const value = raw.trim();
  // Drop the joint left by the cut ("Sí, solo lectura" → "solo lectura") and wrapping parentheses.
  const clean = (rest: string) =>
    rest
      .replace(/^[\s,.;:]+/, '')
      .trim()
      .replace(/^\((.*)\)$/, '$1');
  if (/^(todos|todas)$/i.test(value)) {
    return { level: 'yes', note: value };
  }
  if (/^sí(?=$|[\s(,.;:])/i.test(value)) {
    return { level: 'yes', note: clean(value.slice(2)) };
  }
  if (value === '' || /^[—–-]$/.test(value) || /^no(?=$|[\s(,.;:])/i.test(value)) {
    // Keep the whole phrase as the note ("No (la propia)"): a bare "la propia" reads backwards.
    return { level: 'no', note: clean(value.replace(/^(no|[—–-])/i, '')) ? value : '' };
  }
  return { level: 'partial', note: value };
}

const LEVEL_LABELS: Record<CapabilityLevel, string> = {
  yes: 'Puede',
  partial: 'Con condiciones',
  no: 'No aplica',
};

/**
 * "Qué puede hacer cada rol": capabilities by role, read at a glance. Each cell becomes a green
 * check, an amber "con condiciones" mark (with its condition underneath) or a faint dash, all
 * with text for screen readers. The capability column stays put while scrolling sideways, and
 * hovering a cell lights up its row and column so long tables are easy to follow.
 */
@Component({
  selector: 'app-capability-matrix',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  template: `
    <!-- Phone: one role at a time, picked with pills, so nothing is cut off or slides sideways -->
    <div class="sm:hidden">
      <div
        class="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1"
        role="group"
        aria-label="Elige un rol"
      >
        @for (col of overview().roleColumns; track col; let c = $index) {
          <button
            type="button"
            [attr.aria-pressed]="phoneRole() === c"
            (click)="phoneRole.set(c)"
            class="shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            [class]="
              phoneRole() === c
                ? 'bg-blue-600 text-white ring-transparent'
                : 'bg-surface text-body ring-border hover:bg-surface-hover'
            "
          >
            {{ col }}
          </button>
        }
      </div>
      <ul
        class="divide-y divide-border-subtle rounded-xl bg-surface shadow-sm ring-1 ring-border"
        [attr.aria-label]="'Qué puede hacer: ' + overview().roleColumns[phoneRole()]"
      >
        @for (row of rows(); track row.capability) {
          @if (row.cells[phoneRole()]; as cell) {
            <li class="flex items-start gap-3 px-4 py-3">
              <span class="mt-0.5 shrink-0">
                <ng-container [ngTemplateOutlet]="mark" [ngTemplateOutletContext]="{ cell }" />
              </span>
              <span class="min-w-0 text-sm">
                <span class="block font-medium text-heading">{{ row.capability }}</span>
                @if (cell.note) {
                  <span class="block text-xs leading-snug text-muted">{{ cell.note }}</span>
                }
              </span>
            </li>
          }
        }
      </ul>
    </div>

    <ng-template #mark let-cell="cell">
      @switch (cell.level) {
        @case ('yes') {
          <span
            class="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
            aria-hidden="true"
          >
            <svg
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="3"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          </span>
          <span class="sr-only">Sí</span>
        }
        @case ('partial') {
          <span
            class="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
            aria-hidden="true"
          >
            <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 2a8 8 0 1 0 0 16V2Z" />
              <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2" />
            </svg>
          </span>
          <span class="sr-only">Con condiciones:</span>
        }
        @case ('no') {
          <span
            class="flex h-6 w-6 items-center justify-center text-base text-faint"
            aria-hidden="true"
            >—</span
          >
          <span class="sr-only">No</span>
        }
      }
    </ng-template>

    <div
      class="relative hidden overflow-x-auto rounded-xl bg-surface shadow-sm ring-1 ring-border sm:block"
    >
      <table
        class="w-full min-w-150 border-separate border-spacing-0 text-sm"
        (mouseleave)="hoverCol.set(-1)"
      >
        <thead>
          <tr>
            <th
              scope="col"
              class="sticky left-0 z-10 border-b border-border bg-surface-alt px-4 py-3 text-left text-xs font-semibold text-muted"
            >
              Capacidad
            </th>
            @for (col of overview().roleColumns; track col; let c = $index) {
              <th
                scope="col"
                class="border-b border-border px-3 py-3 text-center text-xs font-semibold transition-colors duration-150"
                [class]="
                  hoverCol() === c || mine() === c
                    ? 'bg-accent-muted text-accent'
                    : 'bg-surface-alt text-heading'
                "
              >
                {{ col }}
                @if (mine() === c) {
                  <span
                    class="ml-1 inline-flex rounded-full bg-blue-600 px-1.5 py-px align-middle text-[10px] font-semibold text-white"
                    >Tú</span
                  >
                }
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of rows(); track row.capability; let last = $last) {
            <tr class="group/row">
              <th
                scope="row"
                class="sticky left-0 z-10 bg-surface px-4 py-3 text-left font-medium text-heading shadow-[1px_0_0_var(--color-border-subtle)] transition-colors duration-150 group-hover/row:bg-surface-hover"
                [class.border-b]="!last"
                [class.border-border-subtle]="!last"
              >
                {{ row.capability }}
              </th>
              @for (cell of row.cells; track $index; let c = $index) {
                <td
                  (mouseenter)="hoverCol.set(c)"
                  class="px-3 py-3 text-center align-middle transition-colors duration-150 group-hover/row:bg-surface-hover"
                  [class.border-b]="!last"
                  [class.border-border-subtle]="!last"
                  [class.bg-surface-alt]="hoverCol() === c && mine() !== c"
                  [class.bg-accent-muted]="mine() === c"
                >
                  <span class="inline-flex flex-col items-center gap-1">
                    @switch (cell.level) {
                      @case ('yes') {
                        <span
                          class="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                          aria-hidden="true"
                        >
                          <svg
                            class="h-3.5 w-3.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="3"
                          >
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              d="m4.5 12.75 6 6 9-13.5"
                            />
                          </svg>
                        </span>
                        <span class="sr-only">Sí</span>
                      }
                      @case ('partial') {
                        <span
                          class="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                          aria-hidden="true"
                        >
                          <svg class="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor">
                            <path d="M10 2a8 8 0 1 0 0 16V2Z" />
                            <circle
                              cx="10"
                              cy="10"
                              r="7"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                            />
                          </svg>
                        </span>
                        <span class="sr-only">Con condiciones:</span>
                      }
                      @case ('no') {
                        <span class="text-base leading-6 text-faint" aria-hidden="true">—</span>
                        <span class="sr-only">No</span>
                      }
                    }
                    @if (cell.note) {
                      <span
                        class="max-w-[11rem] text-xs leading-snug"
                        [class.text-muted]="mine() !== c"
                        [class.text-body]="mine() === c"
                        >{{ cell.note }}</span
                      >
                    }
                  </span>
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    </div>
    <ul
      class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted"
      aria-label="Cómo leer la tabla"
    >
      <li class="inline-flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true"></span
        >{{ labels.yes }}
      </li>
      <li class="inline-flex items-center gap-1.5">
        <span class="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true"></span
        >{{ labels.partial }}
      </li>
      <li class="inline-flex items-center gap-1.5">
        <span class="text-faint" aria-hidden="true">—</span>{{ labels.no }}
      </li>
    </ul>
  `,
})
export class CapabilityMatrix {
  readonly overview = input.required<ManualOverview>();

  protected readonly labels = LEVEL_LABELS;
  protected readonly hoverCol = signal(-1);
  /** The role shown on phones (one at a time). */
  /** Column of the reader's own role ("¿Cuál es tu rol?" on the manual), -1 for none. */
  readonly mine = input(-1);
  /** On phones the reader's role is the one shown first. */
  protected readonly phoneRole = linkedSignal(() => Math.max(0, this.mine()));
  protected readonly rows = computed(() =>
    this.overview().rows.map((row) => ({
      capability: row.capability,
      cells: row.values.map(parseCapability),
    })),
  );
}
