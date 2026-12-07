import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ReadingProgressService } from '../../core/reading-progress/reading-progress.service';
import type { Product } from '../../shared/models/product.model';
import { productSectionKeys } from './data/product-sidebar';
import { ProductsService } from './data/products.service';

/** The card leaves by itself after this long (unless the pointer or focus is on it). */
const VISIBLE_MS = 9000;
/** Brand colors of the confetti: the logo's cyan, deep blue, silver and warm accent, plus Odoo. */
const FACET_COLORS = ['#1b9ad6', '#0b3a6e', '#c9d3dd', '#f59e0b', '#714b67', '#017e84'];

interface Facet {
  readonly color: string;
  readonly dx: string;
  readonly dy: string;
  readonly rotate: string;
  readonly size: string;
  readonly delay: string;
}

/** A burst of small triangles (the logo's facets) flying out from the card, always the same. */
const FACETS: readonly Facet[] = Array.from({ length: 30 }, (_, i) => {
  const angle = (i / 30) * Math.PI * 2 + (i % 3) * 0.35;
  const distance = 120 + ((i * 37) % 110);
  return {
    color: FACET_COLORS[i % FACET_COLORS.length],
    dx: `${Math.round(Math.cos(angle) * distance * 1.6)}px`,
    dy: `${Math.round(Math.sin(angle) * distance - 60)}px`,
    rotate: `${(i * 97) % 540}deg`,
    size: `${8 + (i % 4) * 3}px`,
    delay: `${(i % 5) * 40}ms`,
  };
});

/**
 * "¡Módulo completado!": shown at the moment the reader finishes every section of a module (its
 * documentation and its manual), not every time a finished module is opened. It points to the next
 * stage of the journey, so reading feels like a course. Confetti only without reduced motion.
 */
@Component({
  selector: 'app-module-celebration',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .facet {
      clip-path: polygon(50% 0, 100% 100%, 0 100%);
      animation: facet-burst 1.6s cubic-bezier(0.15, 0.7, 0.3, 1) both;
    }
    @keyframes facet-burst {
      0% {
        transform: translate(0, 0) rotate(0) scale(0.4);
        opacity: 1;
      }
      70% {
        opacity: 1;
      }
      100% {
        transform: translate(var(--dx), var(--dy)) rotate(var(--rotate)) scale(1);
        opacity: 0;
      }
    }
    .card {
      animation: card-in 500ms cubic-bezier(0.2, 0.9, 0.3, 1.25) both;
    }
    @keyframes card-in {
      from {
        transform: translateY(24px) scale(0.92);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .facet {
        display: none;
      }
      .card {
        animation: none;
      }
    }
  `,
  template: `
    @if (visible()) {
      <div
        class="pointer-events-none fixed inset-x-0 bottom-6 z-40 flex justify-center px-4 print:hidden"
      >
        <div
          class="card pointer-events-auto relative w-full max-w-md"
          role="status"
          (mouseenter)="hold.set(true)"
          (mouseleave)="hold.set(false)"
          (focusin)="hold.set(true)"
          (focusout)="hold.set(false)"
        >
          <div class="pointer-events-none absolute top-1/2 left-1/2" aria-hidden="true">
            @for (facet of facets; track $index) {
              <span
                class="facet absolute block"
                [style.background]="facet.color"
                [style.width]="facet.size"
                [style.height]="facet.size"
                [style.--dx]="facet.dx"
                [style.--dy]="facet.dy"
                [style.--rotate]="facet.rotate"
                [style.animation-delay]="facet.delay"
              ></span>
            }
          </div>

          <div
            class="relative flex items-start gap-4 rounded-2xl border border-border bg-surface p-5 shadow-2xl ring-1 ring-black/5"
          >
            <span
              class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-brand to-brand-deep text-white shadow-md"
              aria-hidden="true"
            >
              <svg
                class="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.75"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z"
                />
              </svg>
            </span>
            <div class="min-w-0 flex-1">
              <p class="font-display text-base font-semibold text-heading">¡Módulo completado!</p>
              <p class="mt-0.5 text-sm text-body">
                Leíste todo <strong class="font-semibold text-heading">{{ moduleName() }}</strong
                >. Ya conoces este módulo de punta a punta.
              </p>
              @if (next(); as next) {
                <a
                  [routerLink]="next.routerLink"
                  (click)="dismiss()"
                  class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white transition-colors duration-150 hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                >
                  {{ next.label }}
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
                      d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                    />
                  </svg>
                </a>
              }
            </div>
            <button
              type="button"
              (click)="dismiss()"
              aria-label="Cerrar"
              class="-mt-1 -mr-1 rounded-md p-1.5 text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <svg
                class="h-4 w-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18 18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    }
  `,
})
export class ModuleCelebration {
  readonly product = input.required<Product>();

  private readonly readingProgress = inject(ReadingProgressService);
  private readonly productsService = inject(ProductsService);

  protected readonly facets = FACETS;
  protected readonly visible = signal(false);
  /** Pointer or keyboard focus on the card: it waits instead of leaving. */
  protected readonly hold = signal(false);

  private readonly sectionKeys = computed(() => productSectionKeys(this.product()));
  private readonly complete = computed(() => {
    const keys = this.sectionKeys();
    const read = this.readingProgress.read();
    return keys.length > 0 && keys.every((key) => read.has(key));
  });

  protected readonly moduleName = computed(() => this.product().moduleName ?? this.product().name);

  /** Next stage of the family's journey; after the last one, back to the family page. */
  protected readonly next = computed(() => {
    const product = this.product();
    if (!product.familySlug) {
      return { label: 'Ver todos los productos', routerLink: ['/productos'] };
    }
    const modules = this.productsService.modulesOf(product.familySlug);
    const following = modules[modules.findIndex((module) => module.slug === product.slug) + 1];
    return following
      ? {
          label: `Siguiente: ${following.moduleName ?? following.name}`,
          routerLink: ['/productos', following.slug],
        }
      : { label: 'Ver todo el recorrido', routerLink: ['/productos', product.familySlug] };
  });

  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    // Only the change from "not yet" to "all read" celebrates: a module that was already
    // finished when the page opened stays quiet.
    let previous: { slug: string; complete: boolean } | null = null;
    effect(() => {
      const slug = this.product().slug;
      const complete = this.complete();
      untracked(() => {
        if (previous?.slug === slug && !previous.complete && complete) {
          this.visible.set(true);
          this.scheduleHide();
        }
        previous = { slug, complete };
      });
    });

    // Leaving with the pointer or focus restarts the countdown.
    effect(() => {
      if (!this.hold() && untracked(this.visible)) {
        this.scheduleHide();
      } else {
        clearTimeout(this.timer);
      }
    });

    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected dismiss(): void {
    clearTimeout(this.timer);
    this.visible.set(false);
  }

  private scheduleHide(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.visible.set(false), VISIBLE_MS);
  }
}
