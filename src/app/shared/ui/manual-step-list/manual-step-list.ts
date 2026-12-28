import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { SearchService } from '../../../core/search/search.service';
import type { ManualStep, ScreenshotSelection } from '../../models/product.model';
import { HighlightPipe } from '../../pipes/highlight.pipe';
import { slugify } from '../../utils/slugify';
import { CopyLink } from '../copy-link/copy-link';
import { DocContent } from '../doc-content/doc-content';
import { FleetPractice } from '../fleet-practice/fleet-practice';
import { AccessPractice } from '../access-practice/access-practice';
import { FuelPractice } from '../fuel-practice/fuel-practice';
import { PolicyPractice } from '../policy-practice/policy-practice';
import { ScreenshotBlock } from '../screenshot-block/screenshot-block';
import { WorkshopPractice } from '../workshop-practice/workshop-practice';

@Component({
  selector: 'app-manual-step-list',
  imports: [
    AccessPractice,
    HighlightPipe,
    ScreenshotBlock,
    DocContent,
    CopyLink,
    FleetPractice,
    WorkshopPractice,
    PolicyPractice,
    FuelPractice,
  ],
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
          <div class="group/heading flex items-start gap-1">
            <h3
              class="text-lg font-semibold text-heading"
              [innerHTML]="step.title | highlight: searchService.activeTerm()"
            ></h3>
            @if (anchorId(step.title); as id) {
              <app-copy-link [fragment]="id" [label]="step.title" />
            }
          </div>
          <app-doc-content
            [summary]="step.summary"
            [paragraphs]="step.description"
            [fields]="step.fields ?? []"
            [fieldsLabel]="step.title"
            [tables]="step.tables ?? []"
            [callouts]="step.callouts ?? []"
            [rules]="step.businessRules ?? []"
          />
          @if (step.practice === 'fleet-map') {
            <!-- Its own download, only when the reader gets near it; the box keeps its place. -->
            @defer (on viewport; prefetch on idle) {
              <app-fleet-practice />
            } @placeholder {
              <div
                class="mt-6 h-[40rem] rounded-2xl border border-[#1f3354] bg-[#0b1830] print:hidden"
              ></div>
            }
          }
          @if (step.practice === 'workshop') {
            @defer (on viewport; prefetch on idle) {
              <app-workshop-practice />
            } @placeholder {
              <div
                class="mt-6 h-[40rem] rounded-2xl border border-[#12262a] bg-[#1b3337] print:hidden"
              ></div>
            }
          }
          @if (step.practice === 'fuel') {
            @defer (on viewport; prefetch on idle) {
              <app-fuel-practice />
            } @placeholder {
              <div
                class="mt-6 h-[40rem] rounded-2xl border border-[#2a2232] bg-[#3d3447] print:hidden"
              ></div>
            }
          }
          @if (step.practice === 'access') {
            @defer (on viewport; prefetch on idle) {
              <app-access-practice />
            } @placeholder {
              <div
                class="mt-6 h-[40rem] rounded-2xl border border-[#0c142c] bg-[#1d2c58] print:hidden"
              ></div>
            }
          }
          @if (step.practice === 'policy') {
            @defer (on viewport; prefetch on idle) {
              <app-policy-practice />
            } @placeholder {
              <div
                class="mt-6 h-[40rem] rounded-2xl border border-[#1c1d33] bg-[#2a2c48] print:hidden"
              ></div>
            }
          }
          <app-screenshot-block
            [screenshots]="step.screenshots"
            [windowTitle]="windowTitle()"
            [pending]="!!step.pendingScreenshots"
            (opened)="opened.emit($event)"
          />
        </li>
      }
    </ol>
  `,
})
export class ManualStepList {
  readonly steps = input.required<readonly ManualStep[]>();
  /** Prefix used to build each step's anchor id (e.g. "comun"). Omit when steps don't need their own anchor. */
  readonly idPrefix = input<string | null>(null);
  /** Window-bar title for the step screenshots, e.g. "Odoo ERP › Reclutamiento". */
  readonly windowTitle = input('');
  readonly opened = output<ScreenshotSelection>();

  protected readonly searchService = inject(SearchService);

  protected anchorId(title: string): string | null {
    const prefix = this.idPrefix();
    return prefix ? `${prefix}-${slugify(title)}` : null;
  }
}
