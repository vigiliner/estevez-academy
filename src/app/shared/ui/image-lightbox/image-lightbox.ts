import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import type { ManualScreenshot } from '../../models/product.model';
import {
  HiDpiLoaderParams,
  SCREENSHOT_IMAGE_LOADER,
} from '../screenshot-frame/screenshot-image-loader';

/**
 * Full-screen viewer for a group of screenshots: a blurred backdrop, the capture as large as the
 * screen allows with its numbered markers and legend, and a thumbnail strip to jump between the
 * captures of the same step. Arrow keys page, Escape or a click outside closes.
 */
@Component({
  selector: 'app-image-lightbox',
  imports: [NgOptimizedImage],
  providers: [SCREENSHOT_IMAGE_LOADER],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class:
      'fixed inset-0 z-50 flex flex-col bg-slate-950/90 backdrop-blur-md motion-safe:animate-[fade-in-up_250ms_ease-out]',
    role: 'dialog',
    'aria-modal': 'true',
    '[attr.aria-label]': 'current().alt',
    tabindex: '-1',
    '(keydown.escape)': 'closed.emit()',
    '(keydown.arrowLeft)': 'previous()',
    '(keydown.arrowRight)': 'next()',
    '(click)': 'onBackdropClick($event)',
  },
  template: `
    <div class="flex shrink-0 items-center gap-4 px-4 py-3 text-white sm:px-6">
      <p class="min-w-0 flex-1 truncate text-sm text-white/80">{{ current().alt }}</p>
      @if (hasMultiple()) {
        <span class="shrink-0 text-sm text-white/70 tabular-nums" aria-live="polite">
          {{ index() + 1 }} de {{ images().length }}
        </span>
      }
      <button
        #closeButton
        type="button"
        (click)="closed.emit()"
        aria-label="Cerrar"
        class="shrink-0 rounded-full bg-white/10 p-2 text-white ring-1 ring-white/15 transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <svg
          class="h-5 w-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke-width="2"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
        </svg>
      </button>
    </div>

    <div
      class="relative flex min-h-0 flex-1 items-center justify-center px-4 sm:px-16"
      data-backdrop
    >
      @if (hasMultiple()) {
        <button
          type="button"
          (click)="previous()"
          [disabled]="isFirst()"
          aria-label="Imagen anterior"
          class="absolute left-2 z-10 rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/15 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-25 sm:left-4"
        >
          <svg
            class="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="2"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </button>
      }

      <!-- The image box shrinks to the image, so markers placed in % land on the right spot -->
      <div class="relative max-h-full overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10">
        <img
          [ngSrc]="current().src"
          ngSrcset="1x, 2x"
          [loaderParams]="currentLoaderParams()"
          [width]="current().width"
          [height]="current().height"
          [alt]="current().alt"
          fetchpriority="high"
          class="block h-auto max-h-[calc(100vh-13rem)] w-auto max-w-full object-contain"
        />
        @for (marker of markers(); track $index) {
          <span
            class="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 text-sm font-bold text-white shadow-lg ring-[3px] ring-white transition-transform duration-200"
            [class.scale-125]="highlighted() === $index"
            [style.left.%]="marker.x"
            [style.top.%]="marker.y"
            aria-hidden="true"
          >
            {{ $index + 1 }}
          </span>
        }
      </div>

      @if (hasMultiple()) {
        <button
          type="button"
          (click)="next()"
          [disabled]="isLast()"
          aria-label="Imagen siguiente"
          class="absolute right-2 z-10 rounded-full bg-white/10 p-2.5 text-white ring-1 ring-white/15 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:opacity-25 sm:right-4"
        >
          <svg
            class="h-6 w-6"
            fill="none"
            viewBox="0 0 24 24"
            stroke-width="2"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
          </svg>
        </button>
      }
    </div>

    <div class="shrink-0 space-y-3 px-4 py-4 sm:px-6" data-backdrop>
      @if (markers().length) {
        <ol class="flex flex-wrap justify-center gap-2" aria-label="Qué señala cada marcador">
          @for (marker of markers(); track $index) {
            <li
              (mouseenter)="highlighted.set($index)"
              (mouseleave)="highlighted.set(null)"
              class="inline-flex items-center gap-2 rounded-full bg-white/10 py-1 pr-3 pl-1 text-sm text-white ring-1 ring-white/15"
            >
              <span
                class="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-bold"
                aria-hidden="true"
              >
                {{ $index + 1 }}
              </span>
              <span
                ><span class="sr-only">Marcador {{ $index + 1 }}: </span>{{ marker.label }}</span
              >
            </li>
          }
        </ol>
      }
      @if (hasMultiple()) {
        <div class="flex justify-center gap-2" role="group" aria-label="Capturas">
          @for (image of images(); track image.src + $index) {
            <button
              type="button"
              (click)="index.set($index)"
              [attr.aria-label]="'Captura ' + ($index + 1) + ': ' + image.alt"
              [attr.aria-current]="$index === index() ? 'true' : null"
              class="w-16 overflow-hidden rounded ring-2 transition sm:w-20 focus:outline-none focus-visible:ring-white"
              [class]="
                $index === index() ? 'ring-white' : 'opacity-50 ring-transparent hover:opacity-90'
              "
            >
              <img
                [ngSrc]="image.src"
                [width]="image.width"
                [height]="image.height"
                alt=""
                class="h-auto w-full"
              />
            </button>
          }
        </div>
      }
    </div>
  `,
})
export class ImageLightbox {
  private readonly closeButton = viewChild.required<ElementRef<HTMLButtonElement>>('closeButton');

  readonly images = input.required<readonly ManualScreenshot[]>();
  readonly startIndex = input(0);
  readonly closed = output<void>();

  protected readonly index = linkedSignal(() => Math.max(0, this.startIndex()));
  protected readonly current = computed(() => this.images()[this.index()]);
  protected readonly markers = computed(() => this.current().markers ?? []);
  /** Full screen is where the `@2x` copy matters most (see `ManualScreenshot.hiDpi`). */
  protected readonly currentLoaderParams = computed<HiDpiLoaderParams | undefined>(() => {
    const shot = this.current();
    return shot.hiDpi ? { hiDpi: true, baseWidth: shot.width } : undefined;
  });
  protected readonly highlighted = signal<number | null>(null);
  protected readonly hasMultiple = computed(() => this.images().length > 1);
  protected readonly isFirst = computed(() => this.index() === 0);
  protected readonly isLast = computed(() => this.index() === this.images().length - 1);

  constructor() {
    afterRenderEffect(() => {
      this.closeButton().nativeElement.focus();
    });
  }

  protected previous(): void {
    if (!this.isFirst()) {
      this.index.update((i) => i - 1);
    }
  }

  protected next(): void {
    if (!this.isLast()) {
      this.index.update((i) => i + 1);
    }
  }

  /** Closes on a click on the backdrop itself (outside the image, controls and legend). */
  protected onBackdropClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target === event.currentTarget || target.hasAttribute('data-backdrop')) {
      this.closed.emit();
    }
  }
}
