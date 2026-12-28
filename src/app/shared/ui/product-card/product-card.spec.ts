import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Product } from '../../models/product.model';
import { ProductCard } from './product-card';

function buildProduct(overrides: Partial<Product>): Product {
  return {
    slug: 'demo',
    name: 'Demo',
    shortDescription: 'Descripción de prueba.',
    status: 'disponible',
    functionalDoc: [],
    technicalDoc: [],
    userManual: [],
    ...overrides,
  };
}

describe('ProductCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders an active product as a clickable link', () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', buildProduct({ status: 'en-progreso' }));
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('a')).toBeTruthy();
    expect(host.querySelector('div[aria-disabled]')).toBeFalsy();
    expect(host.textContent).toContain('En progreso');
  });

  it('renders a "proximamente" product as a disabled, non-navigable card', () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', buildProduct({ status: 'proximamente' }));
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('a')).toBeFalsy();
    const disabledCard = host.querySelector('div[aria-disabled="true"]');
    expect(disabledCard).toBeTruthy();
    expect(disabledCard?.className).toContain('opacity-60');
    expect(host.textContent).toContain('Próximamente');
  });

  it('shows a placeholder icon when the product has no logo yet', () => {
    const fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', buildProduct({ status: 'proximamente' }));
    fixture.detectChanges();

    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelector('img')).toBeFalsy();
    expect(host.querySelector('svg')).toBeTruthy();
  });

  it('shows the logo and stands out when it is the one searched', () => {
    const fixture = TestBed.createComponent(ProductCard);
    const product = buildProduct({
      logoUrl: 'demo.png',
      logoWidth: 100,
      logoHeight: 40,
      brandColor: '#1b9ad6',
    });
    fixture.componentRef.setInput('product', product);
    fixture.detectChanges();

    const link: HTMLElement = fixture.nativeElement.querySelector('a');
    expect(link.querySelector('img')?.getAttribute('src')).toContain('demo.png');
    expect(link.style.borderTopColor).not.toBe('');
    expect(link.classList).not.toContain('ring-2');
    fixture.componentRef.setInput('highlighted', true);
    fixture.detectChanges();
    expect(link.classList).toContain('ring-2');
    expect(link.style.borderTopColor).toBe('');
  });
});
