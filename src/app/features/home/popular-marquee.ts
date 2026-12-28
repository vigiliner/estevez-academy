import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import type { FeaturedGuide } from '../../shared/models/product.model';

/** Auto-scroll speed, in pixels per second: slow enough to read a chip as it passes. */
const SPEED_PX_PER_S = 34;
/** Room between chips (the `gap-3` / `pr-3` of the lists), in pixels. */
const GAP_PX = 12;
/** After a swipe on a phone, the ribbon waits this long before moving again. */
const TOUCH_RESUME_MS = 2500;

/**
 * The tasks in the home hero: one line of chips that drifts slowly and never ends, however many
 * there are (each new module adds some). The one crossing the middle grows and lights up in the
 * colors of its product, so the eye always has one task to read. That is a scroll-driven CSS
 * animation: it costs no script, and a browser without it shows the same ribbon, unlit.
 *
 * It moves by scrolling (not a CSS transform), so it can also be swiped on a phone and the
 * browser brings a keyboard-focused chip into view by itself. The chips are drawn twice and the
 * scroll wraps at the end of the first copy, so the loop has no seam; the copy is hidden from
 * screen readers and from the Tab key.
 *
 * It stops while the pointer is over it, while a chip has keyboard focus, after a touch, when it
 * is off screen, and with a pause button that only keyboard users see (WCAG 2.2.2). With reduced motion it does not move at
 * all: it is a line to scroll by hand.
 */
@Component({
  selector: 'app-popular-marquee',
  imports: [RouterLink, NgTemplateOutlet, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'flex items-center',
    '(mouseenter)': 'hovered.set(true)',
    '(mouseleave)': 'hovered.set(false)',
    '(focusin)': 'focused.set(true)',
    '(focusout)': 'onFocusOut($event)',
  },
  styles: `
    .ribbon {
      scrollbar-width: none;
      mask-image: linear-gradient(
        90deg,
        transparent,
        #000 2.5rem,
        #000 calc(100% - 2.5rem),
        transparent
      );
    }
    .ribbon::-webkit-scrollbar {
      display: none;
    }
    @supports (animation-timeline: view()) {
      .ribbon li {
        position: relative;
        view-timeline: --chip inline;
        animation: lens linear both;
        animation-timeline: --chip;
      }
      .ribbon li::before {
        content: '';
        position: absolute;
        inset: -3px;
        border-radius: 999px;
        background: linear-gradient(90deg, var(--family-from), var(--family-to));
        filter: blur(5px);
        opacity: 0;
        animation: glow linear both;
        animation-timeline: --chip;
      }
    }
    @keyframes lens {
      0%,
      100% {
        transform: scale(0.8);
      }
      50% {
        transform: scale(1.08);
      }
    }
    @keyframes glow {
      0%,
      34%,
      66%,
      100% {
        opacity: 0;
      }
      50% {
        opacity: 0.85;
      }
    }
  `,
  template: `
    @if (moving()) {
      <div
        #ribbon
        class="ribbon min-w-0 flex-1 overflow-x-auto overscroll-x-contain py-2.5"
        (scroll)="onUserScroll()"
        (pointerdown)="onPointerDown($event)"
        (pointerup)="onPointerUp()"
        (pointercancel)="onPointerUp()"
      >
        <div class="flex w-max">
          @for (copy of copies; track copy) {
            <ul
              class="flex shrink-0 gap-3 pr-3"
              [attr.aria-label]="copy === 0 ? 'Tareas frecuentes' : null"
              [attr.aria-hidden]="copy === 0 ? null : 'true'"
              [attr.data-copy]="copy"
            >
              @for (guide of guides(); track guide.id) {
                <li class="shrink-0" [attr.data-family]="guide.familySlug">
                  <ng-container
                    [ngTemplateOutlet]="chip"
                    [ngTemplateOutletContext]="{ $implicit: guide, hidden: copy !== 0 }"
                  />
                </li>
              }
            </ul>
          }
        </div>
      </div>

      <!-- No visible pause button (hovering, touching or focusing a chip stops it). This one
           appears only for keyboard users (WCAG 2.2.2: anything that moves on its own can be paused). -->
      <button
        type="button"
        (click)="paused.set(!paused())"
        [attr.aria-pressed]="paused()"
        class="sr-only shrink-0 rounded-full bg-surface px-3 py-1 text-xs font-medium text-heading shadow-sm ring-1 ring-border focus:not-sr-only focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        {{ paused() ? 'Reanudar las guías' : 'Pausar las guías' }}
      </button>
    } @else {
      <!-- Few tasks (they fit) or reduced motion: they stay still. -->
      <ul
        #ribbon
        class="flex min-w-0 flex-1 gap-3 overflow-x-auto py-2.5 [scrollbar-width:none]"
        aria-label="Tareas frecuentes"
      >
        @for (guide of guides(); track guide.id) {
          <li class="animate-fade-in-up shrink-0" [style.animation-delay.ms]="$index * 70">
            <ng-container
              [ngTemplateOutlet]="chip"
              [ngTemplateOutletContext]="{ $implicit: guide, hidden: false }"
            />
          </li>
        }
      </ul>
    }

    <ng-template #chip let-guide let-hidden="hidden">
      <a
        [routerLink]="guide.routerLink"
        [fragment]="guide.fragment"
        [title]="guide.title + ' — ' + guide.productLabel"
        [attr.tabindex]="hidden ? -1 : null"
        class="group relative inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3.5 pl-1.5 text-sm font-medium whitespace-nowrap text-heading shadow-sm transition-[color,border-color,transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:border-brand hover:text-accent hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 motion-reduce:hover:translate-y-0"
      >
        <!-- The icon of the module the guide belongs to, in the Odoo colors like its card on the family
             page (Vigiliner: its own logo). -->
        @if (guide.iconUrl) {
          <span
            class="flex size-7 shrink-0 items-center justify-center rounded-full bg-white p-1 ring-1 ring-black/5 transition-transform duration-200 group-hover:scale-115 motion-reduce:group-hover:scale-100 dark:ring-white/10"
          >
            <img
              [ngSrc]="guide.iconUrl"
              width="64"
              height="64"
              alt=""
              class="h-full w-full object-contain"
            />
          </span>
        } @else if (guide.iconPath) {
          <span
            [attr.data-family]="guide.familySlug"
            class="flex size-7 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-(--family-from) to-(--family-to) text-white shadow-sm transition-transform duration-200 group-hover:scale-115 motion-reduce:group-hover:scale-100"
          >
            <svg
              class="size-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="guide.iconPath" />
            </svg>
          </span>
        }
        {{ guide.label }}
        @if (detailed()) {
          <span class="text-xs font-normal text-muted">· {{ guide.productLabel }}</span>
        }
      </a>
    </ng-template>
  `,
})
export class PopularMarquee {
  readonly guides = input.required<readonly FeaturedGuide[]>();
  /** Each chip also says its module. */
  readonly detailed = input(true);

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly ribbon = viewChild<ElementRef<HTMLElement>>('ribbon');

  protected readonly copies = [0, 1] as const;
  protected readonly paused = signal(false);
  protected readonly hovered = signal(false);
  protected readonly focused = signal(false);
  private readonly touching = signal(false);
  private readonly visible = signal(true);
  private readonly reducedMotion = signal(
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  /**
   * The chips are wider than the space they have (otherwise nothing needs to move). They almost
   * always are: starting as a ribbon keeps the page from jumping once they are measured.
   */
  private readonly overflowing = signal(true);

  /** Drawn as a moving ribbon (two copies) or as a plain list. */
  protected readonly moving = computed(() => this.overflowing() && !this.reducedMotion());
  private readonly running = computed(
    () =>
      this.moving() &&
      this.visible() &&
      !this.paused() &&
      !this.hovered() &&
      !this.focused() &&
      !this.touching(),
  );

  private frame = 0;
  private lastTime = 0;
  /** Fractional scroll position: scrollLeft alone would round away a slow speed. */
  private position = 0;
  private touchTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
      const onMotion = (event: MediaQueryListEvent): void => this.reducedMotion.set(event.matches);
      motion.addEventListener('change', onMotion);

      const resize = new ResizeObserver(() => this.measure());
      resize.observe(this.host.nativeElement);
      const intersection = new IntersectionObserver(([entry]) =>
        this.visible.set(entry?.isIntersecting ?? true),
      );
      intersection.observe(this.host.nativeElement);

      destroyRef.onDestroy(() => {
        motion.removeEventListener('change', onMotion);
        resize.disconnect();
        intersection.disconnect();
        this.stop();
        clearTimeout(this.touchTimer);
      });
    });

    afterRenderEffect(() => {
      this.guides();
      untracked(() => this.measure());
    });

    effect(() => {
      if (this.running()) {
        this.start();
      } else {
        this.stop();
      }
    });
  }

  protected onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget as Node | null;
    if (!next || !this.host.nativeElement.contains(next)) {
      this.focused.set(false);
    }
  }

  protected onPointerDown(event: PointerEvent): void {
    if (event.pointerType !== 'mouse') {
      clearTimeout(this.touchTimer);
      this.touching.set(true);
    }
  }

  protected onPointerUp(): void {
    if (!this.touching()) {
      return;
    }
    clearTimeout(this.touchTimer);
    this.touchTimer = setTimeout(() => this.touching.set(false), TOUCH_RESUME_MS);
  }

  /** A manual swipe or wheel: keep the loop seamless at both ends. */
  protected onUserScroll(): void {
    const el = this.ribbon()?.nativeElement;
    const loop = this.loopWidth();
    if (!el || this.running() || loop <= 0) {
      return;
    }
    if (el.scrollLeft >= loop) {
      el.scrollLeft -= loop;
    } else if (el.scrollLeft <= 0) {
      el.scrollLeft += loop;
    }
  }

  /** Whether one copy of the chips is wider than the room it has. */
  private measure(): void {
    this.overflowing.set(this.chipsWidth() > this.host.nativeElement.clientWidth);
  }

  /** Natural width of one row of chips, measured the same way in both layouts. */
  private chipsWidth(): number {
    const list = this.host.nativeElement.querySelector<HTMLElement>('ul');
    if (!list) {
      return 0;
    }
    const items = Array.from(list.children) as HTMLElement[];
    return items.reduce((sum, item) => sum + item.offsetWidth + GAP_PX, 0);
  }

  /** Width of one copy (chips + trailing gap): where the scroll wraps around. */
  private loopWidth(): number {
    const copy = this.host.nativeElement.querySelector<HTMLElement>('[data-copy="0"]');
    return copy?.offsetWidth ?? 0;
  }

  private start(): void {
    if (this.frame) {
      return;
    }
    this.position = this.ribbon()?.nativeElement.scrollLeft ?? 0;
    this.lastTime = 0;
    const tick = (time: number): void => {
      const el = this.ribbon()?.nativeElement;
      // The ribbon may not be drawn yet on the first frames: just wait for it.
      if (!el) {
        this.frame = requestAnimationFrame(tick);
        return;
      }
      // Cap the step: after a long frame (tab switch, slow device) it must not jump ahead.
      const elapsed = this.lastTime ? Math.min(time - this.lastTime, 50) : 0;
      this.lastTime = time;
      this.position += (SPEED_PX_PER_S * elapsed) / 1000;
      const loop = this.loopWidth();
      if (loop > 0 && this.position >= loop) {
        this.position -= loop;
      }
      el.scrollLeft = this.position;
      this.frame = requestAnimationFrame(tick);
    };
    this.frame = requestAnimationFrame(tick);
  }

  private stop(): void {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }
}
