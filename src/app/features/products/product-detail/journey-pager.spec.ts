import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product, ProductFamily } from '../../../shared/models/product.model';
import { JourneyPager } from './journey-pager';

const FAMILY: ProductFamily = {
  slug: 'demo-erp',
  name: 'Demo ERP',
  shortDescription: '',
  logoUrl: 'demo.png',
  logoWidth: 10,
  logoHeight: 10,
};

function module(slug: string, moduleName: string, moduleStage: string): Product {
  return {
    slug,
    name: `Demo ERP · ${moduleName}`,
    moduleName,
    moduleStage,
    moduleIcon: 'clock',
    familySlug: FAMILY.slug,
    shortDescription: '',
    status: 'disponible',
    functionalDoc: [],
    technicalDoc: [],
    userManual: [],
  };
}

const MODULES = [
  module('demo-a', 'Ventas', 'Venta'),
  module('demo-b', 'Facturas', 'Cobro'),
  module('demo-c', 'Soporte', 'Postventa'),
];

function render(currentSlug: string): HTMLElement {
  const fixture = TestBed.createComponent(JourneyPager);
  fixture.componentRef.setInput('family', FAMILY);
  fixture.componentRef.setInput('modules', MODULES);
  fixture.componentRef.setInput('currentSlug', currentSlug);
  fixture.detectChanges();
  return fixture.nativeElement;
}

function hrefs(host: HTMLElement): (string | null)[] {
  return [...host.querySelectorAll('a')].map((a) => a.getAttribute('href'));
}

describe('JourneyPager', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('links to the previous and next stage from the middle of the journey', () => {
    const host = render('demo-b');
    expect(host.textContent).toContain('Etapa 2 de 3');
    expect(hrefs(host)).toEqual(['/productos/demo-a', '/productos/demo-c']);
    expect(host.textContent).toContain('Siguiente etapa');
    expect(host.textContent).toContain('Postventa');
  });

  it('sends the user back to the family page at either end', () => {
    expect(hrefs(render('demo-a'))).toEqual(['/productos/demo-erp', '/productos/demo-b']);
    const last = render('demo-c');
    expect(hrefs(last)).toEqual(['/productos/demo-b', '/productos/demo-erp']);
    expect(last.textContent).toContain('Recorrido terminado');
  });
});
