import { ChangeDetectionStrategy, Component, computed, effect, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import { PageHero } from '../../../shared/ui/page-hero/page-hero';
import { ProductNotFound } from '../../../shared/ui/product-not-found/product-not-found';
import { buildProductListSidebarItems } from '../data/product-sidebar';
import { ProductsService } from '../data/products.service';
import { FleetStory } from './fleet-story';
import { ModuleCard } from './module-card';

/**
 * Page of a product family (e.g. `/productos/odoo-erp`): the family's header and one card per
 * module, each leading to that module's own documentation and user manual. Every number shown is
 * derived from the content in `ProductsService`, so it stays right as modules are added.
 */
@Component({
  selector: 'app-product-family',
  imports: [FleetStory, ModuleCard, ProductNotFound, PageHero, RouterLink],
  templateUrl: './product-family.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFamily {
  private readonly productsService = inject(ProductsService);
  private readonly sidebarService = inject(SidebarService);

  readonly slug = input.required<string>();

  protected readonly family = computed(() => this.productsService.findFamilyBySlug(this.slug()));
  protected readonly modules = computed(() => this.productsService.modulesOf(this.slug()));

  protected readonly stats = computed(() => {
    const modules = this.modules();
    return [
      { value: modules.length, label: modules.length === 1 ? 'módulo' : 'módulos' },
      {
        value: modules.reduce((total, module) => total + module.userManual.length, 0),
        label: 'manuales por rol',
      },
      {
        value: modules.reduce((total, module) => total + (module.manualGuides?.length ?? 0), 0),
        label: 'guías paso a paso',
      },
    ];
  });

  constructor() {
    effect(() => {
      this.sidebarService.setItems(
        buildProductListSidebarItems(this.productsService.catalog()),
        'Productos',
      );
    });
  }
}
