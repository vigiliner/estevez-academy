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
import { SidebarService } from '../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../core/search/search.service';
import { FamilyCard } from '../../shared/ui/family-card/family-card';
import { ProductCard } from '../../shared/ui/product-card/product-card';
import { normalizeText } from '../../shared/utils/normalize-text';
import {
  buildProductListSidebarItems,
  findCatalogSlugForTerm,
} from '../products/data/product-sidebar';
import { ProductsService } from '../products/data/products.service';
import { HeroFacets } from '../../shared/ui/hero-facets/hero-facets';
import { HeroGreeting } from './hero-greeting';
import { LogoAssembly } from './logo-assembly';
import { PopularMarquee } from './popular-marquee';

const SCROLL_END_TOLERANCE_PX = 4;

@Component({
  selector: 'app-home',
  imports: [ProductCard, FamilyCard, HeroFacets, LogoAssembly, HeroGreeting, PopularMarquee],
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

  protected readonly catalog = this.productsService.catalog;
  protected readonly featuredGuides = this.productsService.featuredGuides;
  protected readonly track = viewChild<ElementRef<HTMLElement>>('track');
  private readonly hero = viewChild<ElementRef<HTMLElement>>('hero');

  protected readonly atStart = signal(true);
  protected readonly atEnd = signal(false);

  protected readonly highlightedSlug = computed<string | null>(() => {
    return findCatalogSlugForTerm(this.catalog(), normalizeText(this.searchService.activeTerm()));
  });

  constructor() {
    effect(() => {
      this.sidebarService.setItems(buildProductListSidebarItems(this.catalog()), 'Productos');
    });

    effect(() => {
      const slug = this.highlightedSlug();
      if (slug) {
        this.scrollProductIntoView(slug);
      }
    });

    afterNextRender(() => this.updateScrollState());
  }

  /**
   * Moves the hero spotlight with the pointer. Writes CSS variables straight to the element
   * instead of going through a signal: it fires on every mouse move and nothing else depends on it.
   */
  protected moveSpotlight(event: PointerEvent): void {
    const el = this.hero()?.nativeElement;
    if (!el || event.pointerType !== 'mouse') {
      return;
    }
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
    el.style.setProperty('--spot-on', '1');
  }

  protected hideSpotlight(): void {
    this.hero()?.nativeElement.style.setProperty('--spot-on', '0');
  }

  protected scrollByCards(direction: 1 | -1): void {
    const el = this.track()?.nativeElement;
    const firstCard = el?.firstElementChild as HTMLElement | null;
    if (!el || !firstCard) {
      return;
    }
    const gap = Number.parseFloat(getComputedStyle(el).columnGap || '0');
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
