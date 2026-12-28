import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReadingProgressService } from '../../../core/reading-progress/reading-progress.service';
import type { Product, ProductFamily } from '../../../shared/models/product.model';
import { productSectionKeys } from '../data/product-sidebar';
import { ProductsService } from '../data/products.service';
import { ModuleCard } from './module-card';
import { ProductFamily as ProductFamilyPage } from './product-family';

const FAMILY: ProductFamily = {
  slug: 'demo-erp',
  name: 'Demo ERP',
  shortDescription: 'Todo en uno.',
  logoUrl: 'demo.png',
  logoWidth: 10,
  logoHeight: 10,
};
const guide = (id: string) => ({ id, title: id, role: '', summary: '', steps: [] });
const role = (id: string) => ({ id, name: id, summary: '', steps: [] });
const VENTAS: Product = {
  slug: 'ventas',
  name: 'Demo ERP · Ventas',
  moduleName: 'Ventas',
  moduleIcon: 'clock',
  familySlug: FAMILY.slug,
  shortDescription: 'Vender.',
  status: 'disponible',
  functionalDoc: [{ title: 'Qué es' }],
  technicalDoc: [],
  userManual: [role('vendedor'), role('gerente')],
  manualGuides: [guide('a'), guide('b')],
};
const NUEVO: Product = {
  ...VENTAS,
  slug: 'nuevo',
  name: 'Nuevo',
  moduleName: undefined,
  moduleIcon: undefined,
  moduleSummary: 'Lo que viene.',
  status: 'en-progreso',
  functionalDoc: [],
  userManual: [],
  manualGuides: undefined,
};

describe('ProductFamily', () => {
  let modules: Product[];
  let family: ProductFamily;

  beforeEach(() => {
    family = FAMILY;
    localStorage.clear();
    const products: Partial<ProductsService> = {
      catalog: signal([]),
      findFamilyBySlug: (slug) => (slug === FAMILY.slug ? family : undefined),
      modulesOf: () => modules,
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProductsService, useValue: products }],
    });
  });

  function open(slug: string): HTMLElement {
    const fixture = TestBed.createComponent(ProductFamilyPage);
    fixture.componentRef.setInput('slug', slug);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const stats = (host: HTMLElement) =>
    [...host.querySelectorAll('dl > div')].map((item) =>
      [...item.children].map((part) => part.textContent?.trim()),
    );

  it('counts modules, manuals and guides from the content', () => {
    modules = [VENTAS, NUEVO];
    const host = open(FAMILY.slug);
    expect(stats(host)).toEqual([
      ['módulos', '2'],
      ['manuales por rol', '2'],
      ['guías paso a paso', '2'],
    ]);
    expect(host.querySelectorAll('app-module-card')).toHaveLength(2);
  });

  it('uses the singular for a single module', () => {
    modules = [VENTAS];
    expect(stats(open(FAMILY.slug))[0]).toEqual(['módulo', '1']);
  });

  it('opens with the living cover instead of the header and the rail', () => {
    modules = [VENTAS, NUEVO];
    family = { ...FAMILY, cover: 'fleet' };
    const host = open(FAMILY.slug);
    expect(host.querySelectorAll('h1')).toHaveLength(1);
    expect(host.querySelector('app-page-hero')).toBeNull();
    expect(host.querySelectorAll('app-fleet-story app-module-card')).toHaveLength(2);
    expect(stats(host)[1]).toEqual(['manuales por rol', '2']);
  });

  it('shows the not-found page for an unknown family', () => {
    modules = [];
    expect(open('no-existe').querySelector('app-product-not-found')).not.toBeNull();
  });

  describe('ModuleCard', () => {
    function card(product: Product) {
      const fixture = TestBed.createComponent(ModuleCard);
      fixture.componentRef.setInput('product', product);
      fixture.detectChanges();
      return { fixture, host: fixture.nativeElement as HTMLElement };
    }

    it('opens the manual first, with a second link to get to know the module', () => {
      const { host } = card(VENTAS);
      const links = [...host.querySelectorAll('a')].map((item) => item.getAttribute('href'));
      expect(links).toEqual(['/productos/ventas/manual', '/productos/ventas']);
      expect(host.textContent).toContain('2 roles y 2 guías');
      expect(host.textContent).not.toContain('Disponible');
    });

    it('shows how much of the module has been read', () => {
      const { fixture, host } = card(VENTAS);
      expect(host.textContent).not.toContain('% leído');
      const progress = TestBed.inject(ReadingProgressService);
      const keys = productSectionKeys(VENTAS);
      progress.markRead(keys[0]);
      fixture.detectChanges();
      expect(host.textContent).toContain(`${Math.round(100 / keys.length)} % leído`);
      keys.forEach((key) => progress.markRead(key));
      fixture.detectChanges();
      expect(host.textContent).not.toContain('% leído');
      expect(host.textContent).toContain('Leído');
    });

    it('marks a module that is not ready, without a manual to open', () => {
      const { host } = card(NUEVO);
      expect(host.textContent).toContain('En progreso');
      expect(host.textContent).toContain('Lo que viene.');
      expect(host.textContent).toContain('0 roles');
      expect(host.querySelectorAll('a')).toHaveLength(1);
    });
  });
});
