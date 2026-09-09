import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SidebarService } from '../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../core/search/search.service';
import { ProductCard } from '../../shared/ui/product-card/product-card';
import { normalizeText } from '../../shared/utils/normalize-text';
import { buildProductListSidebarItems, matchesProductName } from '../products/data/product-sidebar';
import { ProductsService } from '../products/data/products.service';

const SCROLL_END_TOLERANCE_PX = 4;

@Component({
  selector: 'app-home',
  imports: [ProductCard, RouterLink, NgOptimizedImage],
  templateUrl: './home.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(window:resize)': 'updateScrollState()',
  },
})
export class Home {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);
  private readonly searchService = inject(SearchService);

  protected readonly products = this.productsService.allProducts;
  protected readonly track = viewChild<ElementRef<HTMLElement>>('track');

  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);

  protected readonly highlightedSlug = computed<string | null>(() => {
    const term = normalizeText(this.searchService.activeTerm());
    if (!term) {
      return null;
    }
    return this.products().find((product) => matchesProductName(product, term))?.slug ?? null;
  });

  constructor() {
    effect(() => {
      this.sidebarService.setItems(buildProductListSidebarItems(this.products()), 'Productos');
    });

    effect(() => {
      const slug = this.highlightedSlug();
      if (slug) {
        this.scrollProductIntoView(slug);
      }
    });

    afterNextRender(() => this.updateScrollState());
  }

  protected scrollByCards(direction: 1 | -1): void {
    const el = this.track()?.nativeElement;
    const firstCard = el?.firstElementChild as HTMLElement | null;
    if (!el || !firstCard) {
      return;
    }
    const gap = parseFloat(getComputedStyle(el).columnGap || '0');
    el.scrollBy({ left: direction * (firstCard.offsetWidth + gap), behavior: 'smooth' });
  }

  protected updateScrollState(): void {
    const el = this.track()?.nativeElement;
    if (!el) {
      return;
    }
    this.atStart.set(el.scrollLeft <= SCROLL_END_TOLERANCE_PX);
    this.atEnd.set(el.scrollLeft + el.clientWidth >= el.scrollWidth - SCROLL_END_TOLERANCE_PX);
  }

  private scrollProductIntoView(slug: string): void {
    queueMicrotask(() => {
      document
        .getElementById(`product-card-${slug}`)
        ?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
  }
}
