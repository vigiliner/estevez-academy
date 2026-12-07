import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product, ProductFamily } from '../../models/product.model';
import { FamilyCard } from './family-card';

const FAMILY: ProductFamily = {
  slug: 'demo-erp',
  name: 'Demo ERP',
  shortDescription: 'Familia de prueba.',
  logoUrl: 'demo.png',
  logoWidth: 100,
  logoHeight: 40,
};

function buildModule(slug: string, moduleName: string): Product {
  return {
    slug,
    name: `Demo ERP · ${moduleName}`,
    moduleName,
    familySlug: FAMILY.slug,
    moduleIcon: 'clock',
    shortDescription: '',
    status: 'disponible',
    functionalDoc: [],
    technicalDoc: [],
    userManual: [],
  };
}

describe('FamilyCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FamilyCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('links to the family page and lists its modules', () => {
    const fixture = TestBed.createComponent(FamilyCard);
    fixture.componentRef.setInput('family', FAMILY);
    fixture.componentRef.setInput('modules', [
      buildModule('demo-a', 'Ventas'),
      buildModule('demo-b', 'Compras'),
    ]);
    fixture.detectChanges();

    const link: HTMLAnchorElement = fixture.nativeElement.querySelector('a');
    expect(link.getAttribute('href')).toBe('/productos/demo-erp');
    expect(link.textContent).toContain('2 módulos');
    expect(link.querySelectorAll('[title]').length).toBe(2);
    // The accessible name is the visible text plus the module names (no aria-label hiding it).
    expect(link.getAttribute('aria-label')).toBeNull();
    expect(link.textContent).toContain('Demo ERP');
    expect(link.textContent).toContain('Módulos: Ventas, Compras. Explorar módulos');
  });

  it('uses the singular for a family with one module', () => {
    const fixture = TestBed.createComponent(FamilyCard);
    fixture.componentRef.setInput('family', FAMILY);
    fixture.componentRef.setInput('modules', [buildModule('demo-a', 'Ventas')]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('1 módulo');
    expect(fixture.nativeElement.textContent).not.toContain('1 módulos');
  });
});
