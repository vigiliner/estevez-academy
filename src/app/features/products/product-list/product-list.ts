import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FamilyCard } from '../../../shared/ui/family-card/family-card';
import { ProductCard } from '../../../shared/ui/product-card/product-card';
import { injectCatalogView } from '../data/catalog-view';

@Component({
  selector: 'app-product-list',
  imports: [ProductCard, FamilyCard],
  templateUrl: './product-list.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductList {
  private readonly view = injectCatalogView({ block: 'center' });
  protected readonly catalog = this.view.catalog;
  protected readonly highlightedSlug = this.view.highlightedSlug;
}
