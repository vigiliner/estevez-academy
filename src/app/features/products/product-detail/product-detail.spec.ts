import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import type { Product, ProductFamily } from '../../../shared/models/product.model';
import { ProductsService } from '../data/products.service';
import { ProductDetail } from './product-detail';

const FAMILY: ProductFamily = {
  slug: 'demo-erp',
  name: 'Demo ERP',
  shortDescription: '',
  logoUrl: 'demo.png',
  logoWidth: 10,
  logoHeight: 10,
};
const BASE: Product = {
  slug: 'suelto',
  name: 'Suelto',
  shortDescription: 'Descripción corta.',
  status: 'en-progreso',
  functionalDoc: [],
  technicalDoc: [],
  userManual: [],
};
const shot = (name: string) => ({
  src: `capturas/${name}.webp`,
  width: 1200,
  height: 700,
  alt: `Captura de ${name}`,
});
const role = (id: string) => ({ id, name: id, summary: '', steps: [] });

const VENTAS: Product = {
  ...BASE,
  slug: 'ventas',
  name: 'Demo ERP · Ventas',
  moduleName: 'Ventas',
  moduleStage: 'Venta',
  moduleSummary: 'Cómo vender.',
  moduleIcon: 'clock',
  familySlug: FAMILY.slug,
  status: 'disponible',
  functionalDoc: [
    {
      title: 'Qué es',
      paragraphs: ['Sirve para vender.'],
      screenshots: [shot('lista')],
      statusItems: [
        { label: 'Pedidos', text: 'Listo para usar.', tone: 'done' },
        { label: 'Facturas', tone: 'partial' },
      ],
    },
  ],
  technicalDoc: [{ title: 'Modelos', items: ['sale.order'], screenshots: [shot('modelo')] }],
  userManual: [role('vendedor'), role('gerente')],
  manualGuides: [{ id: 'g', title: 'Vender', role: 'vendedor', summary: '', steps: [] }],
};
const COBROS: Product = { ...VENTAS, slug: 'cobros', moduleName: 'Cobros', moduleStage: undefined };
const CON_ICONO: Product = {
  ...BASE,
  slug: 'con-icono',
  iconUrl: 'icono.png',
  statusLabel: 'Beta cerrada',
  userManual: [role('unico')],
};
const CON_LOGO: Product = {
  ...BASE,
  slug: 'con-logo',
  logoUrl: 'logo.png',
  logoWidth: 100,
  logoHeight: 40,
};
const PRODUCTS = [BASE, VENTAS, COBROS, CON_ICONO, CON_LOGO];

const PRODUCTS_SERVICE: Partial<ProductsService> = {
  allProducts: signal(PRODUCTS),
  catalog: signal([]),
  findBySlug: (slug) => PRODUCTS.find((product) => product.slug === slug),
  findFamilyBySlug: (slug) => (slug === FAMILY.slug ? FAMILY : undefined),
  modulesOf: () => [VENTAS, COBROS],
};

describe('ProductDetail', () => {
  let fixture: ComponentFixture<ProductDetail>;
  let host: HTMLElement;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProductsService, useValue: PRODUCTS_SERVICE }],
    });
  });

  function open(slug: string): void {
    fixture = TestBed.createComponent(ProductDetail);
    fixture.componentRef.setInput('slug', slug);
    host = fixture.nativeElement;
    fixture.detectChanges();
  }

  const text = () => host.textContent?.replaceAll(/\s+/g, ' ') ?? '';

  it('presents a module with its stage, its manual and its documentation', () => {
    open('ventas');
    expect(text()).toContain('Etapa 1 de 2: Venta');
    expect(text()).toContain('Cómo vender.');
    expect(text()).toContain('2 roles y 1 guía');
    expect(host.querySelector('a[href="/productos/ventas/manual"]')).not.toBeNull();
    expect(host.querySelector('#func-que-es')?.textContent).toContain('Sirve para vender.');
    expect(host.querySelector('#tec-modelos')?.textContent).toContain('sale.order');
    expect(host.querySelector('app-journey-pager')).not.toBeNull();
    expect(TestBed.inject(SidebarService).switcher()?.items).toHaveLength(2);
  });

  it('shows the status of each part in words, not only with colours', () => {
    open('ventas');
    const items = [...host.querySelectorAll('app-status-list li')].map((item) => item.textContent);
    expect(items[0]).toContain('Completo');
    expect(items[0]).toContain('Listo para usar.');
    expect(items[1]).toContain('Parcial');
  });

  it('leaves out the stage when the module has none', () => {
    open('cobros');
    expect(text()).not.toContain('Etapa 2 de 2:');
  });

  it('says what is still being prepared in a product without documentation', () => {
    open('suelto');
    expect(text()).toContain('orientada a usuarios finales');
    expect(text()).toContain('orientada al equipo técnico');
    expect(text()).toContain('En progreso');
    expect(text()).toContain('Descripción corta.');
    expect(host.querySelector('a[href$="/manual"]')).toBeNull();
    expect(host.querySelector('app-journey-pager')).toBeNull();
    expect(host.querySelector('app-page-hero img')).toBeNull();
  });

  it('uses the icon of the product or, without one, its logo', () => {
    open('con-icono');
    const image = () => host.querySelector('app-page-hero img');
    expect(image()?.getAttribute('src')).toContain('icono.png');
    expect(text()).toContain('Beta cerrada');
    expect(text()).toMatch(/1 rol(?!es)/);
    open('con-logo');
    expect(image()?.getAttribute('alt')).toBe('Suelto logo');
  });

  it.each([
    { section: '#func-que-es', alt: 'Captura de lista' },
    { section: '#tec-modelos', alt: 'Captura de modelo' },
  ])('opens and closes the captures of $section', ({ section, alt }) => {
    open('ventas');
    const frame = host.querySelector(`${section} app-screenshot-frame`)!;
    expect(frame.textContent).toContain('Demo ERP › Ventas');
    frame.querySelector<HTMLElement>('button[title="Pantalla completa"]')!.click();
    fixture.detectChanges();
    const viewer = host.querySelector('app-image-lightbox')!;
    expect(viewer.getAttribute('aria-label')).toBe(alt);
    viewer.querySelector<HTMLElement>('button[aria-label="Cerrar"]')!.click();
    fixture.detectChanges();
    expect(host.querySelector('app-image-lightbox')).toBeNull();
  });

  it('shows the not-found page for an unknown product', () => {
    open('no-existe');
    expect(host.querySelector('app-product-not-found')).not.toBeNull();
    expect(host.querySelector('article')).toBeNull();
  });
});
