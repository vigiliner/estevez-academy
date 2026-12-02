import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../../core/search/search.service';
import { FamilyCard } from '../../../shared/ui/family-card/family-card';
import { ProductCard } from '../../../shared/ui/product-card/product-card';
import { normalizeText } from '../../../shared/utils/normalize-text';
import { buildProductListSidebarItems, findCatalogSlugForTerm } from '../data/product-sidebar';
import { ProductsService } from '../data/products.service';

@Component({
  selector: 'app-product-list',
  imports: [ProductCard, FamilyCard],
  templateUrl: './product-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);
  private readonly searchService = inject(SearchService);

  protected readonly catalog = this.productsService.catalog;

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
  }

  private scrollProductIntoView(slug: string): void {
    queueMicrotask(() => {
      document
        .getElementById(`product-card-${slug}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}
