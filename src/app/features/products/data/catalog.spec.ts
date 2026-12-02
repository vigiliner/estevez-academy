import { TestBed } from '@angular/core/testing';
import { buildProductListSidebarItems, findCatalogSlugForTerm } from './product-sidebar';
import { ProductsService } from './products.service';

describe('Product catalog', () => {
  let service: ProductsService;

  beforeEach(() => {
    service = TestBed.inject(ProductsService);
  });

  it('shows Odoo ERP as a single family entry holding every Odoo module', () => {
    const catalog = service.catalog();
    const families = catalog.filter((entry) => entry.kind === 'family');

    expect(families.map((entry) => entry.slug)).toEqual(['odoo-erp']);
    const odoo = families[0];
    expect(odoo.kind === 'family' && odoo.modules.map((module) => module.slug)).toEqual(
      service
        .allProducts()
        .filter((p) => p.familySlug === 'odoo-erp')
        .map((p) => p.slug),
    );
    expect(catalog.some((entry) => entry.slug === 'odoo-empleados')).toBe(false);
  });

  it('gives every family module a short name, summary, icon and journey stage', () => {
    for (const module of service.modulesOf('odoo-erp')) {
      expect(module.moduleName, module.slug).toBeTruthy();
      expect(module.moduleSummary, module.slug).toBeTruthy();
      expect(module.moduleIcon, module.slug).toBeTruthy();
      expect(module.moduleStage, module.slug).toBeTruthy();
    }
  });

  it('builds a flat sidebar: families are plain links, not dropdowns', () => {
    const items = buildProductListSidebarItems(service.catalog());

    const odoo = items.find((item) => item.label === 'Odoo ERP');
    expect(odoo?.routerLink).toEqual(['/productos', 'odoo-erp']);
    expect(odoo?.children).toBeUndefined();
    expect(items.every((item) => !item.collapsible)).toBe(true);
  });

  it('highlights the family card when the search term is one of its modules', () => {
    const catalog = service.catalog();

    expect(findCatalogSlugForTerm(catalog, 'asistencia')).toBe('odoo-erp');
    expect(findCatalogSlugForTerm(catalog, 'odoo erp')).toBe('odoo-erp');
    expect(findCatalogSlugForTerm(catalog, 'vigiliner')).toBe('vigiliner');
    expect(findCatalogSlugForTerm(catalog, '')).toBeNull();
  });

  it('links every featured guide to a guide that exists in its product manual', () => {
    const guides = service.featuredGuides();
    expect(guides.length).toBeGreaterThan(0);

    for (const guide of guides) {
      const product = service.findBySlug(guide.routerLink[1]);
      const guideIds = (product?.manualGuides ?? []).map((g) => `guia-${g.id}`);
      expect(guideIds, guide.id).toContain(guide.fragment);
      expect(guide.routerLink).toEqual(['/productos', product?.slug, 'manual']);
    }
  });

  it('shows each catalog entry in the sidebar with its own product icon', () => {
    const items = buildProductListSidebarItems(service.catalog());

    expect(items.map((item) => item.label)).toEqual(['Vigiliner', 'Odoo ERP']);
    expect(items.every((item) => !!item.iconUrl)).toBe(true);
  });
});
