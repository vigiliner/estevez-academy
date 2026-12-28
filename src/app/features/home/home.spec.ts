import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { CatalogEntry, Product } from '../../shared/models/product.model';
import { ProductsService } from '../products/data/products.service';
import { Home } from './home';

const product = (slug: string): Product => ({
  slug,
  name: `Producto ${slug}`,
  shortDescription: '',
  status: 'disponible',
  functionalDoc: [],
  technicalDoc: [],
  userManual: [],
});
const CATALOG: CatalogEntry[] = ['a', 'b', 'c'].map((slug) => ({
  kind: 'product',
  slug,
  product: product(slug),
}));

describe('Home', () => {
  let fixture: ComponentFixture<Home>;
  let host: HTMLElement;

  function render(catalog: CatalogEntry[]): void {
    const products: Partial<ProductsService> = {
      catalog: signal(catalog),
      guides: signal([]),
      featuredGuides: signal([]),
      allProducts: signal([]),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProductsService, useValue: products }],
    });
    fixture = TestBed.createComponent(Home);
    host = fixture.nativeElement;
    fixture.detectChanges();
    fixture.detectChanges();
  }

  afterEach(() => vi.restoreAllMocks());

  const button = (label: string) =>
    host.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;
  const hero = () => host.querySelector<HTMLElement>('section')!;
  const track = () => host.querySelector<HTMLElement>('section[tabindex="0"]')!;
  const pointer = (type: string, init: object) =>
    hero().dispatchEvent(Object.assign(new Event(type), init));

  it('says when there are no products yet, without paging buttons', () => {
    render([]);
    expect(host.textContent).toContain('Aún no hay productos documentados.');
    expect(button('Siguiente producto')).toBeNull();
    expect(host.querySelector('app-task-finder')).toBeNull();
  });

  it('enables the paging buttons according to the position of the carousel', () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(1000);
    render(CATALOG);
    const disabled = () => [
      button('Producto anterior').disabled,
      button('Siguiente producto').disabled,
    ];
    const moveTo = (left: number) => {
      track().scrollLeft = left;
      track().dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
    };
    expect(disabled()).toEqual([true, false]);
    moveTo(200);
    expect(disabled()).toEqual([false, false]);
    moveTo(400);
    expect(disabled()).toEqual([false, true]);
  });

  it('moves the carousel one card at a time', () => {
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(600);
    vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(2000);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(300);
    render(CATALOG);
    track().style.columnGap = '24px';
    const scrollBy = vi.fn();
    track().scrollBy = scrollBy;
    button('Siguiente producto').click();
    expect(scrollBy).toHaveBeenLastCalledWith({ left: 324, behavior: 'smooth' });
    track().scrollLeft = 324;
    window.dispatchEvent(new Event('resize'));
    fixture.detectChanges();
    button('Producto anterior').click();
    expect(scrollBy).toHaveBeenLastCalledWith({ left: -324, behavior: 'smooth' });
  });

  it('follows the mouse with the spotlight, but not a finger', () => {
    render(CATALOG);
    hero().getBoundingClientRect = () => ({ left: 10, top: 20 }) as DOMRect;
    const spot = (name: string) => hero().style.getPropertyValue(`--spot-${name}`);
    pointer('pointermove', { pointerType: 'touch', clientX: 110, clientY: 70 });
    expect(spot('on')).toBe('');
    pointer('pointermove', { pointerType: 'mouse', clientX: 110, clientY: 70 });
    expect([spot('x'), spot('y'), spot('on')]).toEqual(['100px', '50px', '1']);
    pointer('pointerleave', {});
    expect(spot('on')).toBe('0');
  });
});
