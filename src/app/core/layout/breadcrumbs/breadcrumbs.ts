import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { BreadcrumbService } from './breadcrumb.service';

@Component({
  selector: 'app-breadcrumbs',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(window:resize)': 'onWindowResize()' },
  template: `
    @if (breadcrumbService.visible()) {
      <nav
        aria-label="Ruta de navegación"
        class="border-b border-border-subtle bg-surface-alt"
        [class.invisible]="wrapped()"
        [class.h-0]="wrapped()"
        [class.overflow-hidden]="wrapped()"
        [class.border-transparent]="wrapped()"
      >
        <ol #list class="flex flex-wrap items-center gap-1.5 px-4 py-2.5 text-sm sm:px-6">
          @for (crumb of breadcrumbService.crumbs(); track $index) {
            <!-- On a phone, only the pages: with the section being read it did not fit, and the bar
                 came and went while scrolling. -->
            <li class="flex items-center gap-1.5" [class.max-sm:hidden]="crumb.section">
              @if (!$last) {
                <a
                  [routerLink]="crumb.routerLink"
                  [fragment]="crumb.fragment"
                  class="inline-flex items-center gap-1 rounded text-muted hover:text-accent hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  @if ($first) {
                    <svg
                      class="h-3.5 w-3.5 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      aria-hidden="true"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75"
                      />
                    </svg>
                  }
                  <span [class.max-sm:sr-only]="$first">{{ crumb.label }}</span>
                </a>
                <span
                  aria-hidden="true"
                  class="text-faint"
                  [class.max-sm:hidden]="breadcrumbService.crumbs()[$index + 1].section"
                  >›</span
                >
              } @else {
                <span class="font-medium text-heading" aria-current="page">{{ crumb.label }}</span>
              }
            </li>
          }
        </ol>
      </nav>
    }
  `,
})
export class Breadcrumbs {
  protected readonly breadcrumbService = inject(BreadcrumbService);

  private readonly list = viewChild<ElementRef<HTMLOListElement>>('list');

  /** True once the crumb list no longer fits on one line — hides the bar instead of letting it wrap. */
  protected readonly wrapped = signal(false);

  constructor() {
    afterRenderEffect((onCleanup) => {
      this.breadcrumbService.crumbs();
      const el = this.list()?.nativeElement;
      if (!el) {
        return;
      }

      const check = () => this.checkWrap(el);
      check();

      const observer = new ResizeObserver(check);
      observer.observe(el);
      onCleanup(() => observer.disconnect());
    });
  }

  protected onWindowResize(): void {
    const el = this.list()?.nativeElement;
    if (el) {
      this.checkWrap(el);
    }
  }

  private checkWrap(el: HTMLElement): void {
    const items = Array.from(el.children) as HTMLElement[];
    if (!items.length) {
      this.wrapped.set(false);
      return;
    }
    const firstRowTop = items[0].offsetTop;
    this.wrapped.set(items.some((item) => item.offsetTop > firstRowTop + 1));
  }
}
