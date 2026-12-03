import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  linkedSignal,
  output,
} from '@angular/core';
import type { ManualScreenshot, ScreenshotMarker } from '../../models/product.model';
import { HiDpiLoaderParams, SCREENSHOT_IMAGE_LOADER } from './screenshot-image-loader';

/** How far the "lupa" zooms into a marker. */
const ZOOM = 2.25;

/**
 * A screenshot presented as an app window: a window bar with where in the product it was taken,
 * the image, and — when the screenshot has `markers` — numbered pins plus a legend. Hovering a
 * pin or its legend entry spotlights that spot; clicking zooms the image into it (the "lupa"), and
 * clicking again, Escape or the image zooms back out. Without a screenshot it renders a skeleton
 * placeholder of the same window, so a step can reserve the space until the capture exists.
 *
 * Content projected with the `frameControls` attribute goes into the window bar (the carousel
 * puts its "1 de 3" arrows there).
 */
@Component({
  selector: 'app-screenshot-frame',
  imports: [NgOptimizedImage],
  providers: [SCREENSHOT_IMAGE_LOADER],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
    '(keydown.escape)': 'zoomOut()',
  },
  template: `
    <figure
      class="overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_2px_rgb(15_23_42/0.06),0_18px_40px_-18px_rgb(15_23_42/0.35)] dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0.8)]"
    >
      <div class="flex h-10 items-center gap-3 border-b border-border bg-surface-alt px-3">
        <span class="flex shrink-0 gap-1.5" aria-hidden="true">
          <span class="h-2.5 w-2.5 rounded-full bg-[#ff5f57]"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-[#febc2e]"></span>
          <span class="h-2.5 w-2.5 rounded-full bg-[#28c840]"></span>
        </span>
        <span class="flex min-w-0 flex-1 justify-center">
          @if (windowTitle()) {
            <span
              class="inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-md bg-surface px-3 py-0.5 text-xs text-muted ring-1 ring-border"
            >
              <svg
                class="h-3 w-3 shrink-0"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fill-rule="evenodd"
                  d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z"
                  clip-rule="evenodd"
                />
              </svg>
              <span class="truncate">{{ windowTitle() }}</span>
            </span>
          }
        </span>
        <ng-content select="[frameControls]" />
        @if (shot(); as shot) {
          <button
            type="button"
            (click)="expand.emit(shot)"
            [attr.aria-label]="'Ver en pantalla completa: ' + shot.alt"
            title="Pantalla completa"
            class="-mr-1 shrink-0 rounded-md p-1.5 text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <svg
              class="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M3.75 3.75v4.5m0-4.5h4.5m-4.5 0L9 9M3.75 20.25v-4.5m0 4.5h4.5m-4.5 0L9 15M20.25 3.75h-4.5m4.5 0v4.5m0-4.5L15 9m5.25 11.25h-4.5m4.5 0v-4.5m0 4.5L15 15"
              />
            </svg>
          </button>
        }
      </div>

      @if (shot(); as shot) {
        <div class="relative overflow-hidden bg-canvas">
          <div
            class="relative transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] motion-reduce:transition-none"
            [style.transform-origin]="origin()"
            [style.transform]="zoomed() === null ? 'none' : 'scale(' + zoomLevel + ')'"
          >
            <button
              type="button"
              (click)="onImageClick(shot)"
              [attr.aria-label]="
                zoomed() === null ? 'Ver en pantalla completa: ' + shot.alt : 'Alejar la imagen'
              "
              class="block w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
              [class.cursor-zoom-in]="zoomed() === null"
              [class.cursor-zoom-out]="zoomed() !== null"
            >
              <img
                [ngSrc]="shot.src"
                ngSrcset="1x, 2x"
                [loaderParams]="loaderParamsOf(shot)"
                [width]="shot.width"
                [height]="shot.height"
                [alt]="shot.alt"
                (load)="loaded.set(true)"
                class="h-auto w-full"
              />
            </button>

            @if (!loaded()) {
              <!-- Shimmer while the image downloads, instead of an empty hole -->
              <div class="screenshot-shimmer absolute inset-0" aria-hidden="true"></div>
            }

            <!-- Spotlight: darkens everything but the marker being pointed at -->
            <div
              class="pointer-events-none absolute inset-0 transition-opacity duration-300 motion-reduce:transition-none"
              [class.opacity-0]="spotlit() === null"
              [style.background]="spotlightBackground()"
              aria-hidden="true"
            ></div>

            @if (loaded()) {
              @for (marker of markers(); track $index) {
                <button
                  type="button"
                  (click)="toggleZoom($index)"
                  (mouseenter)="hovered.set($index)"
                  (mouseleave)="hovered.set(null)"
                  (focus)="hovered.set($index)"
                  (blur)="hovered.set(null)"
                  [attr.aria-label]="markerLabel($index, marker)"
                  [attr.aria-pressed]="zoomed() === $index"
                  class="screenshot-marker group/pin absolute flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white shadow-lg ring-2 sm:h-7 sm:w-7 sm:text-xs sm:ring-[3px] shadow-blue-950/40 ring-white transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus:outline-none focus-visible:ring-blue-300 motion-reduce:transition-none dark:ring-slate-900"
                  [style.left.%]="marker.x"
                  [style.top.%]="marker.y"
                  [style.animation-delay.ms]="$index * 90"
                  [style.transform]="
                    'translate(-50%, -50%) scale(' +
                    (zoomed() === null ? 1 : 1 / zoomLevel) * (spotlit() === $index ? 1.15 : 1) +
                    ')'
                  "
                >
                  @if (spotlit() === $index) {
                    <span
                      class="absolute inset-0 rounded-full bg-blue-500 motion-safe:animate-ping"
                      aria-hidden="true"
                    ></span>
                  }
                  <span class="relative">{{ $index + 1 }}</span>
                </button>
              }
            }
          </div>

          @if (zoomed() !== null) {
            <button
              type="button"
              (click)="zoomOut()"
              class="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/85 px-3 py-1.5 text-xs font-medium text-white shadow-lg backdrop-blur transition-colors hover:bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              <svg
                class="h-3.5 w-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607ZM13.5 10.5h-6"
                />
              </svg>
              Alejar
            </button>
          }
        </div>

        @if (markers().length) {
          <ol
            class="flex flex-wrap gap-2 border-t border-border-subtle bg-surface px-4 py-3"
            aria-label="Qué señala cada marcador"
          >
            @for (marker of markers(); track $index) {
              <li>
                <button
                  type="button"
                  (click)="toggleZoom($index)"
                  (mouseenter)="hovered.set($index)"
                  (mouseleave)="hovered.set(null)"
                  (focus)="hovered.set($index)"
                  (blur)="hovered.set(null)"
                  [attr.aria-pressed]="zoomed() === $index"
                  class="inline-flex items-center gap-2 rounded-2xl border py-1 pr-3 pl-1 text-left text-sm transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  [class]="
                    spotlit() === $index
                      ? 'border-blue-300 bg-accent-muted text-heading dark:border-blue-700'
                      : 'border-border bg-surface text-body hover:border-blue-300'
                  "
                >
                  <span
                    class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold text-white"
                    aria-hidden="true"
                  >
                    {{ $index + 1 }}
                  </span>
                  {{ marker.label }}
                  @if (zoomed() === $index) {
                    <span class="sr-only">(acercado)</span>
                  }
                </button>
              </li>
            }
          </ol>
        }
      } @else {
        <!-- Placeholder: the same window with a skeleton of a form, until the capture exists -->
        <div
          class="relative aspect-[16/7] overflow-hidden bg-canvas"
          role="img"
          aria-label="Captura en preparación"
        >
          <div class="absolute inset-x-0 top-0 h-[7%] bg-surface-alt"></div>
          <div class="absolute inset-x-[4%] top-[14%] space-y-[3%]" aria-hidden="true">
            <div class="screenshot-shimmer h-3 w-1/3 rounded"></div>
            <div class="grid grid-cols-2 gap-[4%] pt-[2%]">
              @for (row of placeholderRows; track row) {
                <div class="flex items-center gap-3">
                  <div class="screenshot-shimmer h-2.5 w-1/4 rounded"></div>
                  <div class="screenshot-shimmer h-6 flex-1 rounded-md"></div>
                </div>
              }
            </div>
          </div>
          <div class="absolute inset-0 flex items-center justify-center">
            <span
              class="inline-flex items-center gap-2 rounded-full bg-surface/90 px-4 py-2 text-sm font-medium text-muted shadow-sm ring-1 ring-border backdrop-blur"
            >
              <svg
                class="h-4 w-4"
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
              Captura en preparación
            </span>
          </div>
        </div>
      }
    </figure>
  `,
})
export class ScreenshotFrame {
  /** The screenshot to show; leave it out to render the "en preparación" placeholder. */
  readonly shot = input<ManualScreenshot | undefined>();
  /** Where in the product the capture was taken, shown in the window bar (e.g. "Odoo ERP › Reclutamiento"). */
  readonly windowTitle = input('');
  readonly expand = output<ManualScreenshot>();

  protected readonly zoomLevel = ZOOM;
  protected readonly placeholderRows = [1, 2, 3, 4, 5, 6];

  protected readonly markers = computed(() => this.shot()?.markers ?? []);

  /** Tells the screenshot loader when the `@2x` copy may be used (see `ManualScreenshot.hiDpi`). */
  protected loaderParamsOf(shot: ManualScreenshot): HiDpiLoaderParams | undefined {
    return shot.hiDpi ? { hiDpi: true, baseWidth: shot.width } : undefined;
  }
  /** Each state resets when a different screenshot is shown (e.g. paging a carousel). */
  protected readonly loaded = linkedSignal({ source: this.shot, computation: () => false });
  protected readonly hovered = linkedSignal<ManualScreenshot | undefined, number | null>({
    source: this.shot,
    computation: () => null,
  });
  protected readonly zoomed = linkedSignal<ManualScreenshot | undefined, number | null>({
    source: this.shot,
    computation: () => null,
  });

  /** The marker in the spotlight: the one pointed at, else the one zoomed into. */
  protected readonly spotlit = computed(() => this.hovered() ?? this.zoomed());

  protected readonly origin = computed(() => {
    const marker = this.markerAt(this.zoomed());
    return marker ? `${marker.x}% ${marker.y}%` : '50% 50%';
  });

  protected readonly spotlightBackground = computed(() => {
    const marker = this.markerAt(this.spotlit());
    if (!marker) {
      return 'transparent';
    }
    // Sized in px-free terms of the image so it scales with it; tighter when zoomed in.
    const [inner, outer] = this.zoomed() === null ? [6, 9] : [3, 5];
    return `radial-gradient(circle at ${marker.x}% ${marker.y}%, transparent ${inner}%, rgb(2 6 23 / 0.55) ${outer}%)`;
  });

  protected toggleZoom(index: number): void {
    this.zoomed.update((current) => (current === index ? null : index));
  }

  protected zoomOut(): void {
    this.zoomed.set(null);
  }

  protected onImageClick(shot: ManualScreenshot): void {
    if (this.zoomed() === null) {
      this.expand.emit(shot);
    } else {
      this.zoomOut();
    }
  }

  protected markerLabel(index: number, marker: ScreenshotMarker): string {
    const action = this.zoomed() === index ? 'alejar' : 'acercar la imagen aquí';
    return `Marcador ${index + 1}: ${marker.label}. Pulsa para ${action}.`;
  }

  private markerAt(index: number | null): ScreenshotMarker | undefined {
    return index === null ? undefined : this.markers()[index];
  }
}
