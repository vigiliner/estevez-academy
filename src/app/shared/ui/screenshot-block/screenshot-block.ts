import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  inject,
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
              (click)="select($index)"
              [attr.aria-label]="'Captura ' + ($index + 1) + ': ' + shot.alt"
              [attr.aria-current]="$index === index() ? 'true' : null"
              class="h-12 w-20 overflow-hidden rounded-md bg-canvas ring-2 transition duration-150 focus:outline-none focus-visible:ring-blue-600"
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
                class="h-full w-full object-cover object-top"
              />
            </button>
          }
        </div>
      }
    } @else if (pending()) {
      <!-- A short note, not an empty window: it reads as planned, not as broken -->
      <p
        class="flex items-start gap-3 rounded-xl border border-dashed border-border bg-surface-alt px-4 py-3 text-sm text-muted"
        role="note"
      >
        <svg
          class="mt-0.5 h-5 w-5 shrink-0 text-subtle"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
          />
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z"
          />
        </svg>
        <span>
          <span class="font-medium text-heading">Captura en preparación.</span>
          Esta pantalla se documentará con una captura en una próxima actualización.
        </span>
      </p>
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

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  /**
   * Shows the chosen capture and brings it to the middle of the screen, smoothly: captures have
   * different heights, and without this the page "jumped" and left the reader somewhere else.
   */
  protected select(index: number): void {
    this.index.set(index);
    requestAnimationFrame(() => {
      const frame = this.host.nativeElement.querySelector('app-screenshot-frame');
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      frame?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  }
}
