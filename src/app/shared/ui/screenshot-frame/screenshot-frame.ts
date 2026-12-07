import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  viewChild,
} from '@angular/core';
import type { ManualScreenshot, ScreenshotMarker } from '../../models/product.model';
import { HiDpiLoaderParams, SCREENSHOT_IMAGE_LOADER } from './screenshot-image-loader';
import { labelSpot, markerBadge, markerBox } from './marker-geometry';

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
    <!-- Never wider than the capture itself (+ borders), so dialogs and phones are not blown up -->
    <figure
      [style.max-width.px]="shot() ? shot()!.width + 2 : null"
      class="mx-auto overflow-hidden rounded-xl border border-border bg-surface shadow-[0_1px_2px_rgb(15_23_42/0.06),0_18px_40px_-18px_rgb(15_23_42/0.35)] dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0.8)]"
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

      <!-- Keyed by src: a different screenshot gets a brand-new <img>, so the browser loads it
           (and fires load) instead of keeping the previous picture from the old srcset. -->
      @for (shot of shownShot(); track shot.src) {
        <!-- A very tall capture (a whole dashboard, a long form) starts folded: the reader sees its
             top and decides to unfold it, instead of scrolling past three screens of picture. -->
        <div
          class="screenshot-fold relative overflow-hidden bg-canvas"
          [style.max-height]="folded() ? foldHeight : null"
        >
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
                [loaderParams]="loaderParams()"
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
              @for (view of markerViews(); track $index) {
                @if (view.box; as box) {
                  <!-- The area being pointed at, framed: it stays readable under the outline -->
                  <span
                    class="pointer-events-none absolute rounded-md ring-[1.5px] transition-[box-shadow] duration-200 motion-reduce:transition-none sm:ring-2"
                    [class]="
                      spotlit() === $index
                        ? 'ring-blue-500 shadow-[0_0_0_5px_rgb(59_130_246/0.28)]'
                        : 'ring-blue-500/90 shadow-[0_0_0_3px_rgb(59_130_246/0.16)]'
                    "
                    [style.left.%]="box.left"
                    [style.top.%]="box.top"
                    [style.width.%]="box.width"
                    [style.height.%]="box.height"
                    aria-hidden="true"
                  ></span>
                }
                <button
                  type="button"
                  (click)="toggleZoom($index)"
                  (mouseenter)="hovered.set($index)"
                  (mouseleave)="hovered.set(null)"
                  (focus)="hovered.set($index)"
                  (blur)="hovered.set(null)"
                  [attr.aria-label]="markerLabel($index, view.marker)"
                  [attr.aria-pressed]="zoomed() === $index"
                  class="screenshot-marker absolute flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[9px] leading-none font-bold text-white shadow-md ring-[1.5px] shadow-blue-950/30 ring-white transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] focus:outline-none focus-visible:ring-blue-300 motion-reduce:transition-none sm:h-5 sm:w-5 sm:text-[11px] sm:ring-2 dark:ring-slate-900"
                  [style.left.%]="view.badge.left"
                  [style.top.%]="view.badge.top"
                  [style.animation-delay.ms]="$index * 90"
                  [style.transform]="
                    'translate(-50%, -50%) scale(' +
                    (zoomed() === null ? 1 : 1 / zoomLevel) * (spotlit() === $index ? 1.15 : 1) +
                    ')'
                  "
                >
                  <span class="relative">{{ $index + 1 }}</span>
                </button>
              }
              @if (labelView(); as view) {
                <!-- The label of the pointed marker, hugging its own area (never on a neighbour).
                     Not on touch screens: there the numbered legend below is the reference. -->
                <span
                  #labelEl
                  class="pointer-events-none absolute z-20 w-max max-w-[min(18rem,60%)] rounded-lg bg-slate-900/95 px-2.5 py-1.5 text-xs leading-snug font-medium text-white shadow-lg [@media(hover:none)]:hidden"
                  [style.left.%]="view.spot.left"
                  [style.right.%]="view.spot.right"
                  [style.top.%]="view.spot.top"
                  [style.bottom.%]="view.spot.bottom"
                  aria-hidden="true"
                >
                  {{ view.marker.label }}
                </span>
              }
            }
          </div>

          @if (folded()) {
            <div
              class="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-b from-transparent via-canvas/80 to-canvas print:hidden"
              aria-hidden="true"
            ></div>
            <div class="absolute inset-x-0 bottom-4 flex justify-center print:hidden">
              <button
                type="button"
                (click)="unfolded.set(true)"
                class="inline-flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold text-heading shadow-lg ring-1 ring-border transition-colors duration-150 hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <svg
                  class="h-4 w-4 text-accent"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="m19.5 8.25-7.5 7.5-7.5-7.5"
                  />
                </svg>
                Ver captura completa
              </button>
            </div>
          }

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
                  (click)="showMarker($index)"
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
      } @empty {
        <!-- Placeholder: the same window with a still skeleton of a form, until the capture exists -->
        <div
          class="relative aspect-[16/7] overflow-hidden bg-canvas"
          role="img"
          aria-label="Captura en preparación"
        >
          <div class="absolute inset-x-0 top-0 h-[7%] bg-surface-alt"></div>
          <div class="absolute inset-x-[4%] top-[14%] space-y-[3%]" aria-hidden="true">
            <div class="screenshot-skeleton h-3 w-1/3 rounded"></div>
            <div class="grid grid-cols-2 gap-[4%] pt-[2%]">
              @for (row of placeholderRows; track row) {
                <div class="flex items-center gap-3">
                  <div class="screenshot-skeleton h-2.5 w-1/4 rounded"></div>
                  <div class="screenshot-skeleton h-6 flex-1 rounded-md"></div>
                </div>
              }
            </div>
          </div>
          <div class="absolute inset-0 flex items-center justify-center">
            <span
              class="inline-flex max-w-[90%] items-center gap-3 rounded-2xl bg-surface/95 px-4 py-2.5 text-left text-sm font-medium text-muted shadow-sm ring-1 ring-border"
            >
              <svg
                class="h-5 w-5 shrink-0"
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
                <span class="block font-semibold text-heading">Captura en preparación</span>
                <span class="block text-xs font-normal">
                  Esta pantalla se documentará con una captura en una próxima actualización.
                </span>
              </span>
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
  /** Geometry of each marker, computed once per screenshot (not on every change detection). */
  protected readonly markerViews = computed(() =>
    this.markers().map((marker) => ({
      marker,
      box: markerBox(marker),
      badge: markerBadge(marker),
      spot: labelSpot(marker),
    })),
  );
  /** The screenshot as a 0/1-item list, so the template can key the image block by its src. */
  protected readonly shownShot = computed(() => {
    const shot = this.shot();
    return shot ? [shot] : [];
  });

  /**
   * Tells the screenshot loader when the `@2x` copy may be used (see `ManualScreenshot.hiDpi`).
   * A `computed`, so it is the SAME object until the screenshot changes: a new object on every
   * change detection made NgOptimizedImage re-set the image again and again (the loading shimmer
   * never went away and the page kept working for nothing).
   */
  protected readonly loaderParams = computed<HiDpiLoaderParams | undefined>(() => {
    const shot = this.shot();
    return shot?.hiDpi ? { hiDpi: true, baseWidth: shot.width } : undefined;
  });
  /** The marker whose label is shown: the one pointed at, while not zoomed in. */
  protected readonly labelView = computed(() => {
    const index = this.spotlit();
    return index === null || this.zoomed() !== null ? null : (this.markerViews()[index] ?? null);
  });
  /** Height a tall capture is folded to (it is still never taller than the capture itself). */
  protected readonly foldHeight = '34rem';
  /** Taller than wide by this much → a long capture that starts folded. */
  private readonly tallRatio = 1.15;
  /** The reader unfolded it (resets with each screenshot). */
  protected readonly unfolded = linkedSignal({ source: this.shot, computation: () => false });
  protected readonly folded = computed(() => {
    const shot = this.shot();
    return !!shot && shot.height / shot.width > this.tallRatio && !this.unfolded();
  });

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

  /**
   * Zoom anchor. Zooming around the marker's own point cut it off when it sat near an edge (an
   * "Aprobar" button in a corner). The anchor is moved just enough that the whole framed area,
   * number included, stays inside the frame after zooming.
   */
  protected readonly origin = computed(() => {
    const marker = this.markerAt(this.zoomed());
    if (!marker) {
      return '50% 50%';
    }
    const box = markerBox(marker) ?? { left: marker.x, top: marker.y, width: 0, height: 0 };
    const keep = (start: number, size: number, center: number): number => {
      const margin = 3; // % kept free around the area (room for the number)
      const low = start - margin;
      const high = start + size + margin;
      // With anchor o, a point p ends at o + ZOOM·(p − o); keep [low, high] inside [0, 100].
      const min = (ZOOM * high - 100) / (ZOOM - 1);
      const max = (ZOOM * low) / (ZOOM - 1);
      const anchor = min > max ? center : Math.min(max, Math.max(min, center));
      // Never outside the image itself, or an empty strip would show next to it.
      return Math.min(100, Math.max(0, anchor));
    };
    return `${keep(box.left, box.width, marker.x)}% ${keep(box.top, box.height, marker.y)}%`;
  });

  protected readonly spotlightBackground = computed(() => {
    const marker = this.markerAt(this.spotlit());
    if (!marker) {
      return 'transparent';
    }
    // Sized in px-free terms of the image so it scales with it; tighter when zoomed in.
    if (marker.w && marker.h) {
      // An ellipse around the framed area, a little larger than it.
      const rx = marker.w * 0.75 + 2;
      const ry = marker.h * 0.75 + 3;
      return `radial-gradient(ellipse ${rx}% ${ry}% at ${marker.x}% ${marker.y}%, transparent 80%, rgb(2 6 23 / 0.5) 100%)`;
    }
    const [inner, outer] = this.zoomed() === null ? [6, 9] : [3, 5];
    return `radial-gradient(circle at ${marker.x}% ${marker.y}%, transparent ${inner}%, rgb(2 6 23 / 0.55) ${outer}%)`;
  });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly labelEl = viewChild<ElementRef<HTMLElement>>('labelEl');

  constructor() {
    // Once a marker label is on screen, measure it: if it would stick out of the image (a tall
    // area near the top, a short screenshot…), slide it back inside. Exact for any size.
    afterRenderEffect(() => {
      this.labelView();
      const label = this.labelEl()?.nativeElement;
      const area = label?.parentElement;
      if (!label || !area) {
        return;
      }
      label.style.translate = '';
      const margin = 6;
      const box = area.getBoundingClientRect();
      const rect = label.getBoundingClientRect();
      const dx =
        rect.left < box.left + margin
          ? box.left + margin - rect.left
          : rect.right > box.right - margin
            ? box.right - margin - rect.right
            : 0;
      const dy =
        rect.top < box.top + margin
          ? box.top + margin - rect.top
          : rect.bottom > box.bottom - margin
            ? box.bottom - margin - rect.bottom
            : 0;
      if (dx || dy) {
        label.style.translate = `${dx}px ${dy}px`;
      }
    });
  }

  /**
   * From the legend under the image: first bring that point of the screenshot to the middle of
   * the screen (it may be far above on a tall capture), then zoom into it — the reader always
   * sees what they picked.
   */
  protected showMarker(index: number): void {
    const wasFolded = this.folded();
    // Unfold first (the point may be below the fold), then scroll once the capture is full height.
    this.toggleZoom(index);
    const scroll = (): void => {
      const pin =
        this.host.nativeElement.querySelectorAll<HTMLElement>('.screenshot-marker')[index];
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      pin?.scrollIntoView({ block: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    };
    if (wasFolded) {
      requestAnimationFrame(() => requestAnimationFrame(scroll));
    } else {
      scroll();
    }
  }

  protected toggleZoom(index: number): void {
    // A marker may sit below the fold: unfold first, so the zoom shows it.
    this.unfolded.set(true);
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
