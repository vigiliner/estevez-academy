import { NgOptimizedImage, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  viewChildren,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { ReadingProgressService } from '../../reading-progress/reading-progress.service';
import {
  SidebarIcon,
  SidebarItem,
  SidebarSwitcher,
} from '../../../shared/models/sidebar-item.model';

/** Class the active anchor ends up with, whether via `routerLinkActive` or a manual `[class.bg-accent-muted]` binding — used as the signal for "this is the active link" when measuring the indicator. */
const ACTIVE_LINK_CLASS = 'bg-accent-muted';

/** How long a section has to stay the one being read before it counts as read. */
const READ_DWELL_MS = 2500;

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgTemplateOutlet, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ng-template #sectionIcon let-name="name">
      @if (name) {
        <svg
          class="h-4 w-4 shrink-0 text-subtle transition-colors duration-150"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          aria-hidden="true"
        >
          <path stroke-linecap="round" stroke-linejoin="round" [attr.d]="iconPath(name)" />
        </svg>
      }
    </ng-template>

    <div class="flex h-full flex-col">
      <nav
        #navRoot
        id="app-sidebar-nav"
        class="relative min-h-0 flex-1 overflow-y-auto px-3 py-4"
        [attr.aria-label]="title() || 'Navegación secundaria'"
      >
        <span
          aria-hidden="true"
          class="pointer-events-none absolute left-0 z-10 w-0.5 rounded-full bg-accent transition-[top,height,opacity] duration-200 ease-out"
          [class.opacity-0]="!indicatorRect()"
          [style.top.px]="indicatorRect()?.top ?? 0"
          [style.height.px]="indicatorRect()?.height ?? 0"
        ></span>
        <div class="mb-3 flex items-center justify-between">
          @if (title()) {
            <p class="px-2 font-display text-sm font-semibold text-heading">
              {{ title() }}
            </p>
          }
          <button
            type="button"
            (click)="closeRequested.emit()"
            class="ml-auto rounded-md p-1.5 text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden"
            aria-label="Cerrar menú"
          >
            <svg
              class="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke-width="1.5"
              stroke="currentColor"
              aria-hidden="true"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        @if (switcher(); as switcher) {
          <nav
            class="mb-4 px-2"
            [attr.data-family]="switcher.familySlug"
            [attr.aria-label]="switcher.label"
          >
            <p class="text-xs font-medium text-muted">{{ switcher.label }}</p>
            <ol class="relative mt-2 flex items-center justify-between">
              <!-- The journey line behind the tiles, like the rail on the family page -->
              <span
                aria-hidden="true"
                class="absolute inset-x-4 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-linear-to-r from-(--family-from)/40 to-(--family-to)/40"
              ></span>
              @for (stop of switcher.items; track stop.label) {
                <li class="group/stop relative">
                  <a
                    [routerLink]="stop.routerLink"
                    (click)="closeRequested.emit()"
                    [attr.aria-label]="stop.label"
                    [attr.aria-current]="stop.active ? 'page' : null"
                    class="relative flex h-9 w-9 items-center justify-center rounded-xl ring-1 transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                    [class]="
                      stop.active
                        ? 'bg-linear-to-br from-(--family-from) to-(--family-to) text-white shadow-md ring-white/20'
                        : 'bg-surface text-subtle ring-border hover:-translate-y-0.5 hover:text-heading hover:shadow-md hover:ring-(--family-from)/40'
                    "
                  >
                    <svg
                      class="h-4.5 w-4.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.6"
                      aria-hidden="true"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        [attr.d]="stop.iconPath"
                      />
                    </svg>
                  </a>
                  <!-- Name on hover/focus: icons alone would leave the reader guessing -->
                  <span
                    aria-hidden="true"
                    class="pointer-events-none absolute top-full z-20 mt-1.5 rounded-md bg-gray-900 px-2 py-1 text-xs font-medium whitespace-nowrap text-white opacity-0 shadow-lg transition-opacity duration-150 group-has-[:focus-visible]/stop:opacity-100 group-hover/stop:opacity-100 dark:bg-white dark:text-gray-900"
                    [class]="$first ? 'left-0' : $last ? 'right-0' : 'left-1/2 -translate-x-1/2'"
                  >
                    {{ stop.label }}
                  </span>
                </li>
              }
            </ol>
          </nav>
        }
        <div class="mx-2 mb-3 border-t border-border-subtle"></div>
        <ul class="space-y-0.5">
          @for (item of items(); track item.label) {
            <li
              [class.mt-6]="!$first && !!item.children?.length && !item.collapsible"
              [class.mt-1.5]="!$first && !!item.collapsible"
            >
              @if (item.children?.length) {
                @if (item.collapsible) {
                  <button
                    #groupHeader
                    type="button"
                    (click)="toggleGroup(item.label)"
                    [attr.aria-expanded]="isGroupExpanded(item.label)"
                    [attr.aria-controls]="'sidebar-group-' + $index"
                    class="group flex w-full items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-[13px] leading-5 font-semibold text-heading transition-colors duration-150 hover:bg-surface-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <span
                      class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-200"
                      [class]="groupTileClass(item.label)"
                      aria-hidden="true"
                    >
                      <svg
                        class="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.5"
                      >
                        <path
                          stroke-linecap="round"
                          stroke-linejoin="round"
                          [attr.d]="iconPath(item.icon)"
                        />
                      </svg>
                    </span>
                    <span class="min-w-0 flex-1 text-left">
                      <span class="block truncate">{{ item.label }}</span>
                      @let progress = groupProgress(item);
                      <span
                        class="flex items-center gap-2 text-xs font-normal text-muted tabular-nums"
                      >
                        @if (progress.read === progress.total) {
                          <span
                            class="inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400"
                          >
                            <svg
                              class="h-3.5 w-3.5"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path
                                fill-rule="evenodd"
                                d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.857-9.809a.75.75 0 0 0-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 1 0-1.06 1.061l2.5 2.5a.75.75 0 0 0 1.137-.089l4-5.5Z"
                                clip-rule="evenodd"
                              />
                            </svg>
                            Leído completo
                          </span>
                        } @else if (progress.read > 0) {
                          {{ progress.read }} de {{ progress.total }} leídas
                          <span
                            class="h-1 w-10 overflow-hidden rounded-full bg-border"
                            aria-hidden="true"
                          >
                            <span
                              class="block h-full rounded-full bg-emerald-500 transition-[width] duration-500 ease-out"
                              [style.width.%]="(progress.read / progress.total) * 100"
                            ></span>
                          </span>
                        } @else {
                          {{ progress.total }} secciones
                        }
                      </span>
                    </span>
                    <svg
                      class="h-3.5 w-3.5 shrink-0 text-faint transition-transform duration-300 ease-out group-hover:text-subtle motion-reduce:transition-none"
                      [class.rotate-90]="isGroupExpanded(item.label)"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.75"
                      aria-hidden="true"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        d="M8.25 4.5l7.5 7.5-7.5 7.5"
                      />
                    </svg>
                  </button>
                } @else {
                  <p class="flex items-center gap-2.5 px-2 py-1 text-xs font-semibold text-muted">
                    <ng-container
                      [ngTemplateOutlet]="sectionIcon"
                      [ngTemplateOutletContext]="{ name: item.icon }"
                    />
                    {{ item.label }}
                  </p>
                }
                <!-- Groups stay in the DOM and animate their height (grid rows 0fr to 1fr);
                     a closed group is inert, so its links leave the tab order and the a11y tree. -->
                <div
                  [id]="'sidebar-group-' + $index"
                  class="grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none"
                  [style.grid-template-rows]="
                    !item.collapsible || isGroupExpanded(item.label) ? '1fr' : '0fr'
                  "
                  [attr.inert]="item.collapsible && !isGroupExpanded(item.label) ? '' : null"
                  (transitionend)="onPanelTransitionEnd($event)"
                >
                  <div class="min-h-0 overflow-hidden">
                    <ul
                      class="mt-1 space-y-0.5 border-l border-border-subtle py-0.5 pr-0.5 pl-3"
                      [class.ml-2]="!item.collapsible"
                      [class.ml-5]="!!item.collapsible"
                    >
                      @for (child of item.children; track child.label) {
                        <li>
                          @if (child.fragment) {
                            @if (child.heading) {
                              <p
                                class="px-2 pb-1 text-xs font-semibold text-muted"
                                [class.pt-3]="!$first"
                                [class.pt-1]="$first"
                              >
                                {{ child.heading }}
                              </p>
                            }
                            <a
                              #navLink
                              [routerLink]="child.routerLink ?? []"
                              [fragment]="child.fragment"
                              (click)="onChildClick(child)"
                              class="group/link relative flex items-start gap-2.5 rounded-md px-2 py-1.5 text-sm leading-5 text-body transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                              [class.bg-accent-muted]="isChildActive(child)"
                              [class.text-accent]="isChildActive(child)"
                              [class.font-medium]="isChildActive(child)"
                              [attr.aria-current]="isChildActive(child) ? 'location' : null"
                            >
                              @if (isRead(child) && !isChildActive(child)) {
                                <!-- Read: a check replaces the number/icon (the active one keeps it) -->
                                <span
                                  aria-hidden="true"
                                  class="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                                >
                                  <svg
                                    class="h-3 w-3"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="3"
                                  >
                                    <path
                                      stroke-linecap="round"
                                      stroke-linejoin="round"
                                      d="m4.5 12.75 6 6 9-13.5"
                                    />
                                  </svg>
                                </span>
                              } @else if (child.marker) {
                                <span
                                  aria-hidden="true"
                                  class="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-md px-1 text-[11px] font-semibold tabular-nums transition-colors duration-150"
                                  [class]="
                                    isChildActive(child)
                                      ? 'bg-blue-600 text-white'
                                      : 'bg-surface-alt text-muted group-hover/link:text-heading'
                                  "
                                >
                                  {{ child.marker }}
                                </span>
                              } @else if (child.glyph) {
                                <svg
                                  class="mt-0.5 h-4 w-4 shrink-0 transition-colors duration-150"
                                  [class]="
                                    isChildActive(child)
                                      ? 'text-accent'
                                      : 'text-faint group-hover/link:text-subtle'
                                  "
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="1.5"
                                  aria-hidden="true"
                                >
                                  <path
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    [attr.d]="iconPath(child.glyph)"
                                  />
                                </svg>
                              }
                              <span class="min-w-0 flex-1">
                                {{ child.label }}
                                @if (child.tag) {
                                  <span
                                    class="ml-1 inline-flex rounded-full bg-blue-600 px-1.5 py-px align-middle text-[10px] font-semibold text-white"
                                    >{{ child.tag }}</span
                                  >
                                }
                                @if (isRead(child)) {
                                  <span class="sr-only">(leída)</span>
                                }
                                @if (child.subtitle) {
                                  <span class="block text-xs text-muted">{{ child.subtitle }}</span>
                                }
                              </span>
                            </a>
                          } @else {
                            <a
                              #navLink
                              [routerLink]="child.routerLink ?? []"
                              (click)="closeRequested.emit()"
                              routerLinkActive="bg-accent-muted text-accent"
                              [routerLinkActiveOptions]="{ exact: true }"
                              class="block rounded-md px-2.5 py-1.5 text-sm text-body transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                            >
                              {{ child.label }}
                            </a>
                          }
                        </li>
                      }
                    </ul>
                  </div>
                </div>
              } @else {
                <a
                  #navLink
                  [routerLink]="item.routerLink ?? []"
                  [fragment]="item.fragment"
                  [title]="item.label"
                  (click)="closeRequested.emit()"
                  routerLinkActive="bg-accent-muted text-accent"
                  [routerLinkActiveOptions]="{ exact: true }"
                  class="group flex gap-2.5 rounded-md px-2.5 py-2 text-sm font-medium text-body transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  [class.items-start]="!item.iconUrl"
                  [class.items-center]="!!item.iconUrl"
                >
                  @if (item.iconUrl) {
                    <span
                      class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 shadow-sm ring-1 ring-black/5 transition-transform duration-150 motion-safe:group-hover:scale-105 dark:ring-white/10"
                    >
                      <img
                        [ngSrc]="item.iconUrl"
                        width="64"
                        height="64"
                        alt=""
                        class="h-full w-full object-contain"
                      />
                    </span>
                  } @else {
                    <span class="mt-0.5">
                      <ng-container
                        [ngTemplateOutlet]="sectionIcon"
                        [ngTemplateOutletContext]="{ name: item.icon }"
                      />
                    </span>
                  }
                  <span class="min-w-0 flex-1">
                    <span class="line-clamp-2 block break-words">{{ item.label }}</span>
                    @if (item.subtitle) {
                      <span class="mt-0.5 block truncate text-xs font-normal text-body">
                        {{ item.subtitle }}
                      </span>
                    }
                  </span>
                  <svg
                    class="mt-0.5 ml-auto h-4 w-4 shrink-0 text-faint transition-all duration-150 group-hover:translate-x-0.5 group-hover:text-subtle"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.5"
                    aria-hidden="true"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      d="M8.25 4.5l7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </a>
              }
            </li>
          } @empty {
            <li class="px-2 text-sm text-muted">Sin contenido para mostrar.</li>
          }
        </ul>
        @if (readKeysOnPage().length) {
          <button
            type="button"
            (click)="resetProgress()"
            class="mt-5 ml-2 inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-xs text-muted transition-colors duration-150 hover:bg-surface-hover hover:text-heading focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <svg
              class="h-3.5 w-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.75"
              aria-hidden="true"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
              />
            </svg>
            Reiniciar mi progreso
          </button>
        }
      </nav>
      <!-- <footer>: the site's contentinfo landmark (all content must sit in a landmark, axe) -->
      <footer
        class="shrink-0 border-t border-border-subtle px-4 py-3 text-center text-xs text-muted"
      >
        © {{ currentYear }} Estevez.jor — Estevez Academy
      </footer>
    </div>
  `,
})
export class Sidebar {
  readonly items = input<readonly SidebarItem[]>([]);
  readonly title = input<string | undefined>();
  readonly switcher = input<SidebarSwitcher | undefined>();
  readonly activeFragment = input<string | null>(null);
  readonly closeRequested = output<void>();
  readonly fragmentActivated = output<string>();

  protected readonly currentYear = new Date().getFullYear();
  private readonly expandedGroups = signal(new Set<string>());

  /**
   * The group the reader is in: the one holding the scroll-spy's active section or, before any
   * section is active, the first group whose links point at the current page (the manual's group
   * on the manual page, "Documentación funcional" on the detail page).
   */
  protected readonly activeGroup = computed(() => {
    const groups = this.items().filter((item) => item.collapsible && item.children?.length);
    const fragment = this.activeFragment();
    this.navigationEnd();
    const holding = fragment
      ? groups.find((group) => group.children!.some((child) => child.fragment === fragment))
      : undefined;
    if (holding) {
      return holding.label;
    }
    const path = this.router.url.split(/[?#]/)[0];
    const onThisPage = groups.find((group) =>
      group.children!.some(
        (child) =>
          !!child.routerLink &&
          this.router.serializeUrl(this.router.createUrlTree([...child.routerLink])) === path,
      ),
    );
    return onThisPage?.label ?? null;
  });

  private readonly router = inject(Router);
  private readonly readingProgress = inject(ReadingProgressService);

  /** Every section of this sidebar (all groups), with the key it is tracked under when read. */
  private readonly sectionKeys = computed(() =>
    this.items().flatMap((item) =>
      (item.children ?? []).flatMap((child) =>
        child.fragment && child.routerLink
          ? [{ child, key: ReadingProgressService.sectionKey(child.routerLink, child.fragment) }]
          : [],
      ),
    ),
  );

  protected readonly readKeysOnPage = computed(() => {
    const read = this.readingProgress.read();
    return this.sectionKeys()
      .map(({ key }) => key)
      .filter((key) => read.has(key));
  });
  private readonly navRoot = viewChild<ElementRef<HTMLElement>>('navRoot');
  private readonly navLinks = viewChildren<ElementRef<HTMLAnchorElement>>('navLink');
  private readonly groupHeaders = viewChildren<ElementRef<HTMLButtonElement>>('groupHeader');
  private readonly navigationEnd = toSignal(
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)),
  );

  protected readonly indicatorRect = signal<{ top: number; height: number } | null>(null);

  constructor() {
    // Accordion that follows the reader: on a new page, or when scrolling into another group's
    // sections, only that group is open. In between, the user opens and closes groups freely.
    effect(() => {
      this.items();
      const active = this.activeGroup();
      untracked(() => this.expandedGroups.set(new Set(active ? [active] : [])));
    });

    // Re-measure the active link whenever the page, the scroll-spy fragment, a group's
    // expanded state, or the route itself changes — any of those can move the active item.
    // A section counts as read once it has been the active one for a moment, so sections merely
    // scrolled past on the way somewhere else are not ticked off.
    effect((onCleanup) => {
      const fragment = this.activeFragment();
      const entry = fragment
        ? this.sectionKeys().find(({ child }) => child.fragment === fragment)
        : undefined;
      if (!entry) {
        return;
      }
      const timer = setTimeout(() => this.readingProgress.markRead(entry.key), READ_DWELL_MS);
      onCleanup(() => clearTimeout(timer));
    });

    afterRenderEffect(() => {
      this.items();
      this.activeFragment();
      this.expandedGroups();
      this.navigationEnd();
      this.updateIndicator();
    });
  }

  private updateIndicator(): void {
    const active = this.navLinks().find((ref) =>
      ref.nativeElement.classList.contains(ACTIVE_LINK_CLASS),
    );
    if (!this.navRoot() || !active) {
      this.indicatorRect.set(null);
      return;
    }
    // Inside a closed group the link is hidden: mark that group's header instead.
    const link = active.nativeElement;
    const closedPanel = link.closest('[inert]');
    const target = closedPanel
      ? (this.groupHeaders().find(
          (header) => header.nativeElement.nextElementSibling === closedPanel,
        )?.nativeElement ?? null)
      : link;
    if (!target) {
      this.indicatorRect.set(null);
      return;
    }
    this.indicatorRect.set({ top: target.offsetTop, height: target.offsetHeight });
  }

  /** Groups below an opening/closing one move while it animates: re-measure once it settles. */
  protected onPanelTransitionEnd(event: TransitionEvent): void {
    if (event.propertyName === 'grid-template-rows') {
      this.updateIndicator();
    }
  }

  protected groupTileClass(label: string): string {
    if (this.isGroupExpanded(label)) {
      return 'bg-blue-600 text-white shadow-sm shadow-blue-600/30';
    }
    return this.activeGroup() === label
      ? 'bg-accent-muted text-accent'
      : 'bg-surface-alt text-subtle group-hover:text-heading';
  }

  protected isGroupExpanded(label: string): boolean {
    return this.expandedGroups().has(label);
  }

  protected toggleGroup(label: string): void {
    this.expandedGroups.update((current) => {
      const next = new Set(current);
      if (next.has(label)) {
        next.delete(label);
      } else {
        next.add(label);
      }
      return next;
    });
  }

  protected isRead(child: SidebarItem): boolean {
    return (
      !!child.fragment &&
      !!child.routerLink &&
      this.readingProgress
        .read()
        .has(ReadingProgressService.sectionKey(child.routerLink, child.fragment))
    );
  }

  protected groupProgress(group: SidebarItem): { read: number; total: number } {
    const children = group.children ?? [];
    return {
      read: children.filter((child) => this.isRead(child)).length,
      total: children.length,
    };
  }

  protected resetProgress(): void {
    this.readingProgress.reset(this.sectionKeys().map(({ key }) => key));
  }

  protected isChildActive(child: SidebarItem): boolean {
    return !!child.fragment && child.fragment === this.activeFragment();
  }

  protected onChildClick(child: SidebarItem): void {
    if (child.fragment) {
      this.fragmentActivated.emit(child.fragment);
    }
    this.closeRequested.emit();
  }

  protected iconPath(icon: SidebarIcon | undefined): string {
    switch (icon) {
      case 'package':
        return 'M20.25 7.5l-8.25-4.5L3.75 7.5m16.5 0l-8.25 4.5m8.25-4.5v9l-8.25 4.5m0-9L3.75 7.5m8.25 4.5v9M3.75 7.5v9l8.25 4.5';
      case 'book-open':
        return 'M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25';
      case 'code':
        return 'M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5';
      case 'users':
        return 'M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z';
      case 'academic-cap':
        return 'M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5';
      case 'user':
        return 'M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z';
      case 'bolt':
        return 'm3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z';
      case 'squares':
        return 'M3.75 6A2.25 2.25 0 0 1 6 3.75h2.25A2.25 2.25 0 0 1 10.5 6v2.25a2.25 2.25 0 0 1-2.25 2.25H6a2.25 2.25 0 0 1-2.25-2.25V6ZM3.75 15.75A2.25 2.25 0 0 1 6 13.5h2.25a2.25 2.25 0 0 1 2.25 2.25V18a2.25 2.25 0 0 1-2.25 2.25H6A2.25 2.25 0 0 1 3.75 18v-2.25ZM13.5 6a2.25 2.25 0 0 1 2.25-2.25H18A2.25 2.25 0 0 1 20.25 6v2.25A2.25 2.25 0 0 1 18 10.5h-2.25a2.25 2.25 0 0 1-2.25-2.25V6ZM13.5 15.75a2.25 2.25 0 0 1 2.25-2.25H18a2.25 2.25 0 0 1 2.25 2.25V18A2.25 2.25 0 0 1 18 20.25h-2.25A2.25 2.25 0 0 1 13.5 18v-2.25Z';
      default:
        return '';
    }
  }
}
