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
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { Title } from '@angular/platform-browser';
import { BreadcrumbService } from '../breadcrumbs/breadcrumb.service';
import { Breadcrumbs } from '../breadcrumbs/breadcrumbs';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { SidebarService } from '../sidebar/sidebar.service';

const SCROLL_ELEVATION_THRESHOLD = 8;
/** Below this scrollable overflow (px), the page is effectively not scrollable — hide the bar instead of showing a stuck sliver. */
const MIN_SCROLLABLE_OVERFLOW = 24;
/** Scroll distance (px) past which the "back to top" button appears. */
const BACK_TO_TOP_THRESHOLD = 480;

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, Header, Sidebar, Breadcrumbs],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'onWindowResize()' },
  styles: `
    .back-to-top {
      bottom: calc(1.5rem + env(safe-area-inset-bottom));
    }
    /* Desktop: clear of a Windows auto-hide taskbar (48 px) that appears over the window. */
    @media (min-width: 64rem) {
      .back-to-top {
        bottom: 4.5rem;
      }
    }
  `,
  template: `
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-surface focus:px-4 focus:py-2 focus:shadow"
    >
      Saltar al contenido principal
    </a>
    <!-- dvh, not vh: the real visible height (phones hide part of 100vh behind the browser bar) -->
    <!-- print: the page flows to its full length (on screen only <main> scrolls) -->
    <div
      class="flex h-dvh flex-col overflow-hidden bg-canvas print:block print:h-auto print:overflow-visible"
    >
      <app-header class="shrink-0 print:hidden" [scrolled]="mainScrolled()" />
      <div class="flex min-h-0 flex-1 items-stretch print:block">
        @if (sidebarService.mobileOpen()) {
          <div
            (click)="sidebarService.closeMobile()"
            class="fixed inset-0 z-30 bg-gray-900/40 backdrop-blur-sm lg:hidden"
            aria-hidden="true"
          ></div>
        }
        <app-sidebar
          [title]="sidebarService.title()"
          [items]="sidebarService.items()"
          [switcher]="sidebarService.switcher()"
          [activeFragment]="sidebarService.activeFragment()"
          (closeRequested)="sidebarService.closeMobile()"
          (fragmentActivated)="sidebarService.activateFragment($event)"
          class="fixed inset-y-0 left-0 z-40 w-72 bg-surface shadow-lg print:hidden transition-transform duration-300 ease-out lg:static lg:z-auto lg:h-full lg:w-64 lg:shrink-0 lg:translate-x-0 lg:border-r lg:border-border lg:shadow-none"
          [class.translate-x-0]="sidebarService.mobileOpen()"
          [class.-translate-x-full]="!sidebarService.mobileOpen()"
        />
        <div class="flex min-w-0 flex-1 flex-col print:block">
          <app-breadcrumbs class="shrink-0 print:hidden" />
          <main
            #main
            id="main-content"
            class="relative min-w-0 flex-1 overflow-y-auto print:overflow-visible"
          >
            @if (readingProgressVisible()) {
              <div
                class="sticky top-0 z-10 h-0.75 bg-border-subtle print:hidden"
                role="progressbar"
                aria-label="Progreso de lectura"
                aria-valuemin="0"
                aria-valuemax="100"
                [attr.aria-valuenow]="readingProgressPercent()"
              >
                <!-- scaleX, not width: the GPU moves it without re-laying out or repainting the page -->
                <div
                  class="h-full origin-left bg-accent"
                  [style.transform]="'scaleX(' + readingProgress() + ')'"
                ></div>
              </div>
            }
            <router-outlet />
            <!-- Safe space at the end of a long page: the Windows auto-hide taskbar and the phone's
                 home bar are drawn on top of the window and used to hide the last links. Only when
                 the page scrolls anyway: on a page that fits, it would add a scroll of its own. -->
            <div
              #endSpace
              class="h-16 pb-[env(safe-area-inset-bottom)] print:hidden"
              [class.hidden]="!endSpaceShown()"
              aria-hidden="true"
            ></div>
            <button
              type="button"
              (click)="scrollToTop()"
              aria-label="Volver arriba"
              [attr.tabindex]="showBackToTop() ? null : -1"
              [attr.aria-hidden]="!showBackToTop()"
              class="back-to-top fixed right-4 z-20 print:hidden flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-all duration-200 hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:right-6"
              [class.opacity-0]="!showBackToTop()"
              [class.pointer-events-none]="!showBackToTop()"
              [class.translate-y-2]="!showBackToTop()"
            >
              <!-- How much of the page is read: the ring fills while scrolling down -->
              <svg
                class="absolute inset-0 h-full w-full -rotate-90"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="22"
                  fill="none"
                  stroke="currentColor"
                  stroke-opacity="0.25"
                  stroke-width="2.5"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="22"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2.5"
                  stroke-linecap="round"
                  pathLength="100"
                  stroke-dasharray="100"
                  [attr.stroke-dashoffset]="100 - readingProgressPercent()"
                />
              </svg>
              <svg
                class="relative h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                aria-hidden="true"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  d="M4.5 15.75l7.5-7.5 7.5 7.5"
                />
              </svg>
            </button>
          </main>
        </div>
      </div>
    </div>
  `,
})
export class Shell {
  protected readonly sidebarService = inject(SidebarService);
  protected readonly mainScrolled = signal(false);
  protected readonly showBackToTop = signal(false);

  private readonly router = inject(Router);
  private readonly main = viewChild<ElementRef<HTMLElement>>('main');
  private readonly endSpace = viewChild<ElementRef<HTMLElement>>('endSpace');
  /** The page is taller than the window even without the end space (see the template). */
  protected readonly endSpaceShown = signal(false);
  protected readonly readingProgress = signal(0);
  private readonly scrollableOverflow = signal(0);
  /** Only used to retrigger measurement below — each new page can have a different content height. */
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );

  protected readonly readingProgressVisible = computed(
    () => this.scrollableOverflow() > MIN_SCROLLABLE_OVERFLOW,
  );
  protected readonly readingProgressPercent = computed(() => this.readingProgress() * 100);

  constructor() {
    // Scroll is handled once per frame, outside the template: a template (scroll) binding ran the
    // page's change detection on every scroll event, dozens of times per second (2026-12-03).
    const destroyRef = inject(DestroyRef);

    // Each page names its own browser tab (from the same source as the breadcrumbs).
    const title = inject(Title);
    const breadcrumbs = inject(BreadcrumbService);
    effect(() => title.setTitle(breadcrumbs.pageTitle()));
    afterNextRender(() => {
      const el = this.main()?.nativeElement;
      if (!el) {
        return;
      }
      let frame = 0;
      const onScroll = (): void => {
        if (frame) {
          return;
        }
        frame = requestAnimationFrame(() => {
          frame = 0;
          this.onMainScroll(el);
        });
      };
      el.addEventListener('scroll', onScroll, { passive: true });
      destroyRef.onDestroy(() => {
        el.removeEventListener('scroll', onScroll);
        cancelAnimationFrame(frame);
      });
    });

    afterRenderEffect(() => {
      this.navigationEnd();
      const el = this.main()?.nativeElement;
      if (el) {
        this.updateReadingProgress(el);
      }
    });
  }

  private onMainScroll(el: HTMLElement): void {
    this.mainScrolled.set(el.scrollTop > SCROLL_ELEVATION_THRESHOLD);
    this.showBackToTop.set(el.scrollTop > BACK_TO_TOP_THRESHOLD);
    this.updateReadingProgress(el);
  }

  protected scrollToTop(): void {
    const el = this.main()?.nativeElement;
    if (!el) {
      return;
    }
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    el.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  protected onWindowResize(): void {
    const el = this.main()?.nativeElement;
    if (el) {
      this.updateReadingProgress(el);
    }
  }

  private updateReadingProgress(el: HTMLElement): void {
    const overflow = el.scrollHeight - el.clientHeight;
    // Measured without the end space itself, so showing it never decides whether it is shown.
    const contentOverflow = overflow - (this.endSpace()?.nativeElement.offsetHeight ?? 0);
    this.endSpaceShown.set(contentOverflow > 0);
    this.scrollableOverflow.set(overflow);
    const progress = overflow > 0 ? Math.min(1, Math.max(0, el.scrollTop / overflow)) : 0;
    // Steps of 0.5 %: smooth to the eye, and the bar only re-renders when it visibly moves.
    this.readingProgress.set(Math.round(progress * 200) / 200);
  }
}
