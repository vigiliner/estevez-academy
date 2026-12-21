import { TestBed } from '@angular/core/testing';
import {
  buildModuleSwitcher,
  buildProductListSidebarItems,
  buildProductSidebarItems,
  findCatalogSlugForTerm,
  productSectionKeys,
} from './product-sidebar';
import { ProductsService } from './products.service';

describe('Product catalog', () => {
  let service: ProductsService;

  beforeEach(() => {
    service = TestBed.inject(ProductsService);
  });

  it('shows each family as a single entry holding every one of its modules', () => {
    const catalog = service.catalog();
    const families = catalog.filter((entry) => entry.kind === 'family');

    expect(families.map((entry) => entry.slug)).toEqual(['vigiliner', 'odoo-erp']);
    for (const entry of families) {
      expect(entry.kind === 'family' && entry.modules.map((module) => module.slug)).toEqual(
        service
          .allProducts()
          .filter((p) => p.familySlug === entry.slug)
          .map((p) => p.slug),
      );
    }
    expect(catalog.some((entry) => entry.slug === 'vigiliner-monitoreo')).toBe(false);
    expect(catalog.some((entry) => entry.slug === 'odoo-empleados')).toBe(false);
  });

  it('gives every family module a short name, summary, icon and journey stage', () => {
    for (const module of service.allProducts().filter((product) => product.familySlug)) {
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

  it('mixes the featured guides of every product, each with its module icon', () => {
    const guides = service.featuredGuides();
    const products = guides.map((guide) => guide.routerLink[1]);

    // Taking turns: the first guides come from different products (none takes over the ribbon).
    expect(new Set(products.slice(0, 3)).size).toBe(3);
    expect(products).toContain('vigiliner-monitoreo');
    expect(products.some((slug) => slug.startsWith('odoo-'))).toBe(true);
    expect(guides.every((guide) => !!guide.iconPath || !!guide.iconUrl)).toBe(true);
  });

  it('shows each catalog entry in the sidebar with its own product icon', () => {
    const items = buildProductListSidebarItems(service.catalog());

    expect(items.map((item) => item.label)).toEqual(['Vigiliner', 'Odoo ERP']);
    expect(items.every((item) => !!item.iconUrl)).toBe(true);
  });

  it('shows the documentation groups of every product in the sidebar as dropdowns', () => {
    for (const product of service.allProducts().filter((p) => p.status !== 'proximamente')) {
      const groups = buildProductSidebarItems(product);
      expect(groups.length, product.slug).toBeGreaterThan(0);
      for (const group of groups) {
        expect(group.collapsible, `${product.slug} · ${group.label}`).toBe(true);
        expect(group.children?.length, `${product.slug} · ${group.label}`).toBeGreaterThan(0);
      }
    }
  });

  it('numbers the documentation sections in the sidebar like the cards on the page', () => {
    const product = service.findBySlug('odoo-reclutamiento')!;
    const [functional] = buildProductSidebarItems(product);
    expect(functional.children?.map((child) => child.marker)).toEqual(
      product.functionalDoc.map((_, index) => `${index + 1}`),
    );
  });

  it('lets a family module jump to any sibling module from the sidebar in one click', () => {
    const modules = service.modulesOf('odoo-erp');
    const current = modules[1];
    const switcher = buildModuleSwitcher(current, modules, 'manual')!;

    expect(switcher.items.map((item) => item.routerLink[1])).toEqual(modules.map((m) => m.slug));
    expect(switcher.items.filter((item) => item.active).map((item) => item.routerLink[1])).toEqual([
      current.slug,
    ]);
    expect(switcher.items.every((item) => !!item.iconPath)).toBe(true);
    const alone = { ...current, familySlug: undefined };
    expect(buildModuleSwitcher(alone, modules, 'detail')).toBeUndefined();
  });

  it('tells a chapter of the story in every module of a family with a cover', () => {
    for (const module of service.modulesOf('vigiliner')) {
      expect(module.moduleStory?.time, module.slug).toMatch(/^\d\d:\d\d$/);
      expect(module.moduleStory?.title, module.slug).toBeTruthy();
      expect(module.moduleStory?.text, module.slug).toBeTruthy();
    }
  });

  it('tracks reading progress over every documentation and manual section of a module', () => {
    for (const module of service.modulesOf('odoo-erp')) {
      const keys = productSectionKeys(module);
      const sections = buildProductSidebarItems(module).flatMap((group) => group.children ?? []);
      expect(keys.length, module.slug).toBe(sections.length);
      expect(new Set(keys).size, module.slug).toBe(keys.length);
    }
  });
});
