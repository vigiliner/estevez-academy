import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { SearchService } from '../../../core/search/search.service';
import type { ManualStep, ScreenshotSelection } from '../../models/product.model';
import { HighlightPipe } from '../../pipes/highlight.pipe';
import { slugify } from '../../utils/slugify';
import { ScreenshotBlock } from '../screenshot-block/screenshot-block';

@Component({
  selector: 'app-manual-step-list',
  imports: [HighlightPipe, ScreenshotBlock],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol class="mt-8 space-y-10 border-l border-border pl-6">
      @for (step of steps(); track step.title) {
        <li [attr.id]="anchorId(step.title)" class="relative scroll-mt-6">
          <span
            class="absolute -left-9 top-0 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white"
            aria-hidden="true"
          >
            {{ $index + 1 }}
          </span>
          <h3
            class="text-lg font-semibold text-heading"
            [innerHTML]="step.title | highlight: searchService.activeTerm()"
          ></h3>
          @for (paragraph of step.description; track paragraph) {
            <p
              class="mt-2 text-justify text-body"
              [innerHTML]="paragraph | highlight: searchService.activeTerm()"
            ></p>
          }
          @if (step.businessRules?.length) {
            <div
              class="mt-3 rounded-lg border-l-4 border-amber-400 bg-amber-50 p-3 dark:border-amber-600 dark:bg-amber-950"
            >
              <p
                class="text-xs font-semibold uppercase tracking-wide text-amber-800 dark:text-amber-300"
              >
                Reglas de negocio
              </p>
              <ul class="mt-1.5 list-disc space-y-1 pl-5 text-justify text-sm text-amber-900 dark:text-amber-200">
                @for (rule of step.businessRules; track rule) {
                  <li [innerHTML]="rule | highlight: searchService.activeTerm()"></li>
                }
              </ul>
            </div>
          }
          <app-screenshot-block [screenshots]="step.screenshots" (opened)="opened.emit($event)" />
          @if (!step.screenshots?.length && step.pendingScreenshots) {
            <p
              class="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface-alt px-3 py-1 text-xs font-medium text-muted"
            >
              Captura pendiente
            </p>
          }
        </li>
      }
    </ol>
  `,
})
export class ManualStepList {
  readonly steps = input.required<readonly ManualStep[]>();
  /** Prefix used to build each step's anchor id (e.g. "comun"). Omit when steps don't need their own anchor. */
  readonly idPrefix = input<string | null>(null);
  readonly opened = output<ScreenshotSelection>();

  protected readonly searchService = inject(SearchService);

  protected anchorId(title: string): string | null {
    const prefix = this.idPrefix();
    return prefix ? `${prefix}-${slugify(title)}` : null;
  }
}
