import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged, startWith } from 'rxjs';
import { SearchService } from '../../../core/search/search.service';
import { ProductsService } from '../../../features/products/data/products.service';
import type { FeaturedGuide } from '../../models/product.model';
import { SearchResult, SearchResultKind } from '../../models/search-result.model';

let nextSearchId = 0;
const MIN_QUERY_LENGTH = 2;
const RECENT_KEY = 'estevez-academy-recent-searches';
const MAX_RECENT = 4;
const MAX_SUGGESTED_GUIDES = 6;

/** What the empty search box offers: the reader's last searches and the popular guides. */
type Suggestion =
  | { readonly kind: 'recent'; readonly term: string }
  | { readonly kind: 'guide'; readonly guide: FeaturedGuide };

const KIND_LABELS: Record<SearchResultKind, string> = {
  functional: 'Funcional',
  technical: 'Técnica',
  manual: 'Manual',
};

const KIND_BADGE_CLASSES: Record<SearchResultKind, string> = {
  functional: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
  technical: 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300',
  manual: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
};

@Component({
  selector: 'app-search',
  imports: [ReactiveFormsModule, NgOptimizedImage],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'relative block',
    '(focusout)': 'onFocusOut($event)',
    '(document:keydown)': 'onDocumentKeydown($event)',
  },
  template: `
    <label [for]="inputId" class="sr-only">Buscar en el contenido de los productos</label>
    <div class="relative">
      <svg
        class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-subtle"
        fill="none"
        viewBox="0 0 24 24"
        stroke-width="2"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          d="m21 21-5.2-5.2m1.7-5.3a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
        />
      </svg>
      <input
        #input
        [id]="inputId"
        type="text"
        [formControl]="control"
        role="combobox"
        aria-autocomplete="list"
        [attr.aria-expanded]="panelOpen()"
        [attr.aria-controls]="listboxId"
        [attr.aria-activedescendant]="activeIndex() >= 0 ? optionId(activeIndex()) : null"
        autocomplete="off"
        placeholder="Buscar en productos…"
        [attr.aria-keyshortcuts]="shortcut() ? 'Control+K Meta+K' : null"
        class="w-full rounded-lg border border-border bg-surface-alt py-2 pl-9 text-sm text-heading placeholder:text-subtle transition-shadow duration-200 hover:border-subtle focus:outline-none focus-visible:border-blue-600 focus-visible:shadow-[0_0_0_6px_rgba(37,99,235,0.12)] focus-visible:ring-2 focus-visible:ring-blue-600"
        [class.pr-3]="!showCounter() && !showShortcutHint()"
        [class.pr-16]="showShortcutHint()"
        [class.pr-20]="showCounter()"
        (focus)="isOpen.set(true)"
        (input)="isOpen.set(true)"
        (keydown)="onKeydown($event)"
      />
      @if (showCounter()) {
        <span
          aria-hidden="true"
          class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-medium tabular-nums text-muted"
        >
          {{ counterLabel() }}
        </span>
      } @else if (showShortcutHint()) {
        <kbd
          aria-hidden="true"
          class="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md border pointer-coarse:hidden border-border bg-surface px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted"
        >
          {{ shortcutLabel }}
        </kbd>
      }
    </div>

    <div class="sr-only" aria-live="polite">{{ liveMessage() }}</div>

    @if (panelOpen()) {
      <div
        class="animate-dropdown-in absolute left-0 right-0 top-full z-50 mt-2 max-h-[28rem] origin-top overflow-y-auto rounded-lg border border-border bg-surface shadow-lg"
      >
        @if (suggesting()) {
          <!-- Empty box: where to start, instead of a blank panel -->
          <div [id]="listboxId" role="listbox" aria-label="Sugerencias" class="py-2">
            @for (group of suggestionGroups(); track group.label) {
              <div role="group" [attr.aria-label]="group.label">
                <p
                  class="px-4 pt-2 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase"
                  aria-hidden="true"
                >
                  {{ group.label }}
                </p>
                @for (item of group.items; track item.index) {
                  <div
                    [id]="optionId(item.index)"
                    role="option"
                    [attr.aria-selected]="item.index === activeIndex()"
                    (mousedown)="$event.preventDefault()"
                    (click)="choose(item.suggestion)"
                    class="flex cursor-pointer items-center gap-3 px-4 py-2 text-sm transition-colors duration-150 hover:bg-surface-hover"
                    [class.bg-accent-muted]="item.index === activeIndex()"
                  >
                    @switch (item.suggestion.kind) {
                      @case ('recent') {
                        <svg
                          class="h-4 w-4 shrink-0 text-subtle"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="2"
                          aria-hidden="true"
                        >
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                          />
                        </svg>
                        <span class="truncate text-heading">{{ termOf(item.suggestion) }}</span>
                      }
                      @case ('guide') {
                        @let guide = guideOf(item.suggestion);
                        @if (guide.iconUrl) {
                          <span
                            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white p-0.5 ring-1 ring-black/5"
                          >
                            <img
                              [ngSrc]="guide.iconUrl"
                              width="64"
                              height="64"
                              alt=""
                              class="h-full w-full object-contain"
                            />
                          </span>
                        } @else {
                          <span
                            [attr.data-family]="guide.familySlug"
                            class="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-linear-to-br from-(--family-from) to-(--family-to) text-white"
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
                                [attr.d]="guide.iconPath"
                              />
                            </svg>
                          </span>
                        }
                        <span class="min-w-0 flex-1 truncate font-medium text-heading">{{
                          guide.label
                        }}</span>
                        <span class="shrink-0 text-xs text-muted">{{ guide.productLabel }}</span>
                      }
                    }
                  </div>
                }
              </div>
            }
          </div>
        } @else if (results().length) {
          <ul
            [id]="listboxId"
            role="listbox"
            aria-label="Resultados de búsqueda"
            class="divide-y divide-border-subtle"
          >
            @for (result of results(); track result.id; let i = $index) {
              <li
                [id]="optionId(i)"
                role="option"
                [attr.aria-selected]="i === activeIndex()"
                (mousedown)="$event.preventDefault()"
                (click)="activate(result)"
                class="cursor-pointer px-4 py-3 transition-colors duration-150 hover:bg-surface-hover"
                [class.bg-accent-muted]="i === activeIndex()"
              >
                <div class="flex items-center gap-2">
                  <span class="truncate text-sm font-medium text-heading">{{ result.title }}</span>
                  <span
                    class="shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium"
                    [class]="kindBadgeClasses[result.kind]"
                  >
                    {{ kindLabels[result.kind] }}
                  </span>
                </div>
                <p class="mt-0.5 truncate text-xs text-muted">
                  {{ result.productName }} · {{ result.sectionLabel }}
                </p>
                <p class="mt-1 line-clamp-2 text-xs text-body">{{ result.snippet }}</p>
              </li>
            }
          </ul>
        } @else {
          <p class="px-4 py-6 text-center text-sm text-muted">
            Sin resultados para "{{ query() }}"
          </p>
        }
      </div>
    }
  `,
})
export class Search {
  private readonly searchService = inject(SearchService);
  private readonly productsService = inject(ProductsService);
  private readonly router = inject(Router);

  /** Last searches that led somewhere, newest first, kept in this browser. */
  private readonly recent = signal<readonly string[]>(this.loadRecent());

  /** Ctrl/⌘+K focuses this instance. Only one instance on a page should enable it. */
  readonly shortcut = input(false);

  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  protected readonly shortcutLabel =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent)
      ? '⌘ K'
      : 'Ctrl K';

  protected readonly control = new FormControl('', { nonNullable: true });
  protected readonly isOpen = signal(false);
  protected readonly activeIndex = signal(-1);

  protected readonly inputId = `app-search-input-${nextSearchId++}`;
  protected readonly listboxId = `${this.inputId}-listbox`;

  protected readonly kindLabels = KIND_LABELS;
  protected readonly kindBadgeClasses = KIND_BADGE_CLASSES;

  protected readonly query = toSignal(
    this.control.valueChanges.pipe(
      startWith(this.control.value),
      debounceTime(150),
      distinctUntilChanged(),
    ),
    { initialValue: this.control.value },
  );

  protected readonly results = computed<SearchResult[]>(() => {
    const term = this.query().trim();
    return term.length >= MIN_QUERY_LENGTH ? this.searchService.search(term) : [];
  });

  protected readonly totalMatches = computed(() => {
    const term = this.query().trim();
    return term.length >= MIN_QUERY_LENGTH ? this.searchService.totalMatches(term) : 0;
  });

  protected readonly showCounter = computed(() => this.query().trim().length >= MIN_QUERY_LENGTH);
  protected readonly showShortcutHint = computed(() => this.shortcut() && !this.showCounter());

  protected readonly counterLabel = computed(() => {
    const count = this.totalMatches();
    return `${count} resultado${count === 1 ? '' : 's'}`;
  });

  /** The box is open and empty: show suggestions instead of results. */
  protected readonly suggesting = computed(() => this.isOpen() && this.query().trim() === '');

  protected readonly suggestionGroups = computed(() => {
    const recent: Suggestion[] = this.recent().map((term) => ({ kind: 'recent', term }));
    const guides: Suggestion[] = this.productsService
      .featuredGuides()
      .slice(0, MAX_SUGGESTED_GUIDES)
      .map((guide) => ({ kind: 'guide', guide }));
    const groups = [
      { label: 'Búsquedas recientes', suggestions: recent },
      { label: 'Guías populares', suggestions: guides },
    ].filter((group) => group.suggestions.length);
    let index = 0;
    return groups.map((group) => ({
      label: group.label,
      items: group.suggestions.map((suggestion) => ({ suggestion, index: index++ })),
    }));
  });

  private readonly suggestions = computed(() =>
    this.suggestionGroups().flatMap((group) => group.items.map((item) => item.suggestion)),
  );

  protected readonly panelOpen = computed(
    () =>
      (this.isOpen() && this.query().trim().length >= MIN_QUERY_LENGTH) ||
      (this.suggesting() && this.suggestions().length > 0),
  );

  protected readonly liveMessage = computed(() => {
    const term = this.query().trim();
    if (term.length < MIN_QUERY_LENGTH) {
      return '';
    }
    const count = this.totalMatches();
    return count ? `${this.counterLabel()} encontrados` : 'Sin resultados';
  });

  constructor() {
    effect(() => {
      this.results();
      this.suggesting();
      this.activeIndex.set(-1);
    });

    effect(() => {
      this.searchService.setActiveTerm(this.query());
    });
  }

  protected optionId(index: number): string {
    return `${this.listboxId}-option-${index}`;
  }

  protected onFocusOut(event: FocusEvent): void {
    const host = event.currentTarget as HTMLElement | null;
    const next = event.relatedTarget as Node | null;
    if (!host || !next || !host.contains(next)) {
      this.close();
    }
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.shortcut() || event.key.toLowerCase() !== 'k' || !(event.ctrlKey || event.metaKey)) {
      return;
    }
    event.preventDefault();
    const input = this.inputRef().nativeElement;
    input.focus();
    input.select();
  }

  protected termOf(suggestion: Suggestion): string {
    return suggestion.kind === 'recent' ? suggestion.term : '';
  }

  protected guideOf(suggestion: Suggestion): FeaturedGuide {
    return (suggestion as Extract<Suggestion, { kind: 'guide' }>).guide;
  }

  /** A recent search fills the box again; a guide opens right away. */
  protected choose(suggestion: Suggestion): void {
    if (suggestion.kind === 'recent') {
      this.control.setValue(suggestion.term);
      this.isOpen.set(true);
      this.inputRef().nativeElement.focus();
      return;
    }
    this.router.navigate([...suggestion.guide.routerLink], {
      fragment: suggestion.guide.fragment,
    });
    this.close();
  }

  protected onKeydown(event: KeyboardEvent): void {
    const suggesting = this.suggesting();
    const total = suggesting ? this.suggestions().length : this.results().length;

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        this.moveActive(1, total);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.moveActive(-1, total);
        break;
      case 'Enter':
        if (suggesting) {
          this.chooseActive(event);
        } else {
          this.activateActive(event);
        }
        break;
      case 'Escape':
        event.preventDefault();
        this.close();
        break;
    }
  }

  /** Moves the selected option up or down, wrapping at both ends. */
  private moveActive(step: 1 | -1, total: number): void {
    if (!total) {
      return;
    }
    this.isOpen.set(true);
    this.activeIndex.set((this.activeIndex() + step + total) % total);
  }

  /** Enter on the suggestions: only acts on the one selected with the arrows. */
  private chooseActive(event: KeyboardEvent): void {
    const suggestion = this.suggestions()[this.activeIndex()];
    if (suggestion) {
      event.preventDefault();
      this.choose(suggestion);
    }
  }

  /** Enter on the results: the selected one, or the first if none is selected. */
  private activateActive(event: KeyboardEvent): void {
    const result = this.results()[Math.max(this.activeIndex(), 0)];
    if (result) {
      event.preventDefault();
      this.activate(result);
    }
  }

  protected activate(result: SearchResult): void {
    this.saveRecent(this.query().trim());
    this.router.navigate([...result.route], { fragment: result.fragment });
    this.close();
  }

  private loadRecent(): readonly string[] {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
      return Array.isArray(parsed)
        ? parsed.filter((term): term is string => typeof term === 'string').slice(0, MAX_RECENT)
        : [];
    } catch {
      return [];
    }
  }

  private saveRecent(term: string): void {
    if (term.length < MIN_QUERY_LENGTH) {
      return;
    }
    const lower = term.toLowerCase();
    const next = [term, ...this.recent().filter((t) => t.toLowerCase() !== lower)].slice(
      0,
      MAX_RECENT,
    );
    this.recent.set(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {
      // Private mode or full storage: suggestions still work for this visit.
    }
  }

  private close(): void {
    this.isOpen.set(false);
    this.activeIndex.set(-1);
  }
}
