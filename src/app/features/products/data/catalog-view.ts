import { DOCUMENT, Signal, computed, effect, inject } from '@angular/core';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { SearchService } from '../../../core/search/search.service';
import type { CatalogEntry } from '../../../shared/models/product.model';
import { normalizeText } from '../../../shared/utils/normalize-text';
import { buildProductListSidebarItems, findCatalogSlugForTerm } from './product-sidebar';
import { ProductsService } from './products.service';

/**
 * What the pages that list the catalog have in common: its sidebar, and the card that matches the
 * search, which is brought into view with `scroll`. Call it while the component is created.
 */
export function injectCatalogView(scroll: ScrollIntoViewOptions): {
  readonly catalog: Signal<readonly CatalogEntry[]>;
  readonly highlightedSlug: Signal<string | null>;
} {
  const document = inject(DOCUMENT);
  const sidebar = inject(SidebarService);
  const search = inject(SearchService);
  const { catalog } = inject(ProductsService);
  const highlightedSlug = computed(() =>
    findCatalogSlugForTerm(catalog(), normalizeText(search.activeTerm())),
  );

  effect(() => sidebar.setItems(buildProductListSidebarItems(catalog()), 'Productos'));
  effect(() => {
    const slug = highlightedSlug();
    if (!slug) return;
    queueMicrotask(() =>
      document
        .getElementById(`product-card-${slug}`)
        ?.scrollIntoView({ behavior: 'smooth', ...scroll }),
    );
  });

  return { catalog, highlightedSlug };
}
