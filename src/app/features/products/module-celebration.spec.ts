import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ReadingProgressService } from '../../core/reading-progress/reading-progress.service';
import type { Product } from '../../shared/models/product.model';
import { productSectionKeys } from './data/product-sidebar';
import { ProductsService } from './data/products.service';
import { ModuleCelebration } from './module-celebration';

@Component({ template: '' })
class Blank {}

function module(slug: string, overrides: Partial<Product> = {}): Product {
  return {
    slug,
    name: `Demo · ${slug}`,
    moduleName: slug,
    familySlug: 'demo-erp',
    shortDescription: '',
    status: 'disponible',
    functionalDoc: [{ title: 'Qué es' }, { title: 'Alcance' }],
    technicalDoc: [],
    userManual: [],
    ...overrides,
  };
}

const VENTAS = module('ventas');
const COBROS = module('cobros');
const SUELTO = module('suelto', { familySlug: undefined, moduleName: undefined });

describe('ModuleCelebration', () => {
  let fixture: ComponentFixture<ModuleCelebration>;
  let host: HTMLElement;
  let progress: ReadingProgressService;

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    const products: Partial<ProductsService> = { modulesOf: () => [VENTAS, COBROS] };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: '**', component: Blank }]),
        { provide: ProductsService, useValue: products },
      ],
    });
    progress = TestBed.inject(ReadingProgressService);
  });

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  function open(product: Product): void {
    fixture = TestBed.createComponent(ModuleCelebration);
    fixture.componentRef.setInput('product', product);
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  function readAll(product: Product): void {
    productSectionKeys(product).forEach((key) => progress.markRead(key));
  }

  function finish(product: Product): void {
    open(product);
    readAll(product);
    fixture.detectChanges();
  }

  function wait(ms: number): void {
    vi.advanceTimersByTime(ms);
    fixture.detectChanges();
  }

  const card = () => host.querySelector('[role="status"]');
  const send = (type: string) => {
    card()!.dispatchEvent(new Event(type));
    fixture.detectChanges();
  };

  it('appears only when the last section is read', () => {
    open(VENTAS);
    const [first, second] = productSectionKeys(VENTAS);
    progress.markRead(first);
    fixture.detectChanges();
    expect(card()).toBeNull();
    progress.markRead(second);
    fixture.detectChanges();
    expect(card()?.textContent).toContain('¡Módulo completado!');
    expect(card()?.textContent).toContain('ventas');
  });

  it('stays quiet for a module finished on an earlier visit, or opened next', () => {
    readAll(VENTAS);
    readAll(COBROS);
    open(VENTAS);
    expect(card()).toBeNull();
    fixture.componentRef.setInput('product', COBROS);
    fixture.detectChanges();
    expect(card()).toBeNull();
  });

  it('never celebrates a module without content', () => {
    open(module('vacio', { functionalDoc: [] }));
    expect(card()).toBeNull();
  });

  it.each([
    { product: VENTAS, label: 'Siguiente: cobros', href: '/productos/cobros' },
    { product: COBROS, label: 'Ver todo el recorrido', href: '/productos/demo-erp' },
    { product: SUELTO, label: 'Ver todos los productos', href: '/productos' },
  ])('after $product.slug it suggests "$label"', ({ product, label, href }) => {
    finish(product);
    const link = card()?.querySelector('a');
    expect(link?.textContent?.trim()).toBe(label);
    expect(link?.getAttribute('href')).toBe(href);
  });

  it('leaves by itself after nine seconds', () => {
    finish(VENTAS);
    wait(8_999);
    expect(card()).not.toBeNull();
    wait(1);
    expect(card()).toBeNull();
  });

  it.each([
    ['mouseenter', 'mouseleave'],
    ['focusin', 'focusout'],
  ])('waits from %s to %s and then starts the countdown again', (enter, leave) => {
    finish(VENTAS);
    wait(5_000);
    send(enter);
    wait(60_000);
    expect(card()).not.toBeNull();
    send(leave);
    wait(8_999);
    expect(card()).not.toBeNull();
    wait(1);
    expect(card()).toBeNull();
  });

  it.each(['a', 'button'])('closes when the reader uses its %s', (selector) => {
    finish(VENTAS);
    card()!.querySelector<HTMLElement>(selector)!.click();
    fixture.detectChanges();
    expect(card()).toBeNull();
  });
});
