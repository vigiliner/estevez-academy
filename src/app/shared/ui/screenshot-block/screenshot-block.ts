import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import type { ManualScreenshot, ScreenshotSelection } from '../../models/product.model';
import { ScreenshotFrame } from '../screenshot-frame/screenshot-frame';

/**
 * The screenshots of one step or section. One capture shows in an app-window frame; several
 * become a carousel inside that same frame, paged from the window bar or from the thumbnail strip
 * underneath. Opening full screen keeps the lightbox to this group of screenshots only.
 */
@Component({
  selector: 'app-screenshot-block',
  imports: [NgOptimizedImage, ScreenshotFrame],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'mt-5 block' },
  template: `
    @if (shots().length) {
      <app-screenshot-frame
        [shot]="current()"
        [windowTitle]="windowTitle()"
        (expand)="opened.emit({ screenshots: shots(), screenshot: $event })"
      >
        @if (shots().length > 1) {
          <span frameControls class="flex shrink-0 items-center gap-0.5 text-xs text-muted">
            <button
              type="button"
              (click)="index.set(index() - 1)"
              [disabled]="index() === 0"
              aria-label="Captura anterior"
              class="rounded-md p-1 transition-colors hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <svg
                class="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M15.75 19.5 8.25 12l7.5-7.5"
                />
              </svg>
            </button>
            <span class="min-w-11 text-center tabular-nums" aria-live="polite">
              {{ index() + 1 }} de {{ shots().length }}
            </span>
            <button
              type="button"
              (click)="index.set(index() + 1)"
              [disabled]="index() === shots().length - 1"
              aria-label="Captura siguiente"
              class="rounded-md p-1 transition-colors hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-35 disabled:hover:bg-transparent"
            >
              <svg
                class="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="m8.25 4.5 7.5 7.5-7.5 7.5"
                />
              </svg>
            </button>
          </span>
        }
      </app-screenshot-frame>

      @if (shots().length > 1) {
        <div class="mt-3 flex justify-center gap-2" aria-label="Capturas de este paso" role="group">
          @for (shot of shots(); track shot.src + $index) {
            <button
              type="button"
              (click)="index.set($index)"
              [attr.aria-label]="'Captura ' + ($index + 1) + ': ' + shot.alt"
              [attr.aria-current]="$index === index() ? 'true' : null"
              class="w-20 overflow-hidden rounded-md ring-2 transition duration-150 focus:outline-none focus-visible:ring-blue-600"
              [class]="
                $index === index()
                  ? 'ring-blue-600'
                  : 'opacity-60 ring-transparent hover:opacity-100 hover:ring-border'
              "
            >
              <img
                [ngSrc]="shot.src"
                [width]="shot.width"
                [height]="shot.height"
                alt=""
                class="h-auto w-full"
              />
            </button>
          }
        </div>
      }
    } @else if (pending()) {
      <app-screenshot-frame [windowTitle]="windowTitle()" />
    }
  `,
})
export class ScreenshotBlock {
  readonly screenshots = input<readonly ManualScreenshot[] | undefined>();
  /** Where in the product the captures were taken, for the window bar (e.g. "Odoo ERP › Reclutamiento"). */
  readonly windowTitle = input('');
  /** Reserve the space with an "en preparación" placeholder when there is no capture yet. */
  readonly pending = input(false);
  readonly opened = output<ScreenshotSelection>();

  protected readonly shots = computed(() => this.screenshots() ?? []);
  protected readonly index = linkedSignal({ source: this.shots, computation: () => 0 });
  protected readonly current = computed(() => this.shots()[this.index()]);
}
