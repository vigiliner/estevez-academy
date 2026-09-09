import { ChangeDetectionStrategy, Component, computed, effect, inject } from '@angular/core';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../../core/search/search.service';
import { ProductCard } from '../../../shared/ui/product-card/product-card';
import { normalizeText } from '../../../shared/utils/normalize-text';
import { buildProductListSidebarItems, matchesProductName } from '../data/product-sidebar';
import { ProductsService } from '../data/products.service';

@Component({
  selector: 'app-product-list',
  imports: [ProductCard],
  templateUrl: './product-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);
  private readonly searchService = inject(SearchService);

  protected readonly products = this.productsService.allProducts;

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
  }

  private scrollProductIntoView(slug: string): void {
    queueMicrotask(() => {
      document
        .getElementById(`product-card-${slug}`)
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  }
}
