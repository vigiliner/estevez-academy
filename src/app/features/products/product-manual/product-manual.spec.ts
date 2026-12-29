import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { SidebarService } from '../../../core/layout/sidebar/sidebar.service';
import type { Product, ProductFamily } from '../../../shared/models/product.model';
import { ProductsService } from '../data/products.service';
import { ProductManual } from './product-manual';

const FAMILY: ProductFamily = {
  slug: 'demo-erp',
  name: 'Demo ERP',
  shortDescription: '',
  logoUrl: 'demo.png',
  logoWidth: 10,
  logoHeight: 10,
};
const shot = (name: string) => ({
  src: `capturas/${name}.webp`,
  width: 1200,
  height: 700,
  alt: `Captura de ${name}`,
});

const BASE: Product = {
  slug: 'demo-permisos',
  name: 'Demo ERP · Permisos',
  shortDescription: '',
  status: 'disponible',
  functionalDoc: [],
  technicalDoc: [],
  userManual: [],
};
const PERMISOS: Product = {
  ...BASE,
  moduleName: 'Permisos',
  moduleIcon: 'clock',
  familySlug: FAMILY.slug,
  userManual: [
    {
      id: 'empleado',
      name: 'Empleado',
      summary: 'Pide permisos.',
      steps: [
        { title: 'Pedir', description: ['Abre.'], screenshots: [shot('pedir'), shot('ver')] },
      ],
    },
    { id: 'rh', name: 'Recursos Humanos: permisos', summary: 'Aprueba.', steps: [] },
    { id: 'invitado', name: 'Invitado', summary: 'Solo mira.', steps: [] },
  ],
  manualOverview: {
    roleColumns: ['Empleado', 'Recursos Humanos'],
    rows: [{ capability: 'Pedir', values: ['Sí', 'Sí'] }],
  },
  manualCommonSteps: [
    {
      title: 'Entrar al sistema',
      description: ['Escribe tu correo.'],
      screenshots: [shot('entrar')],
    },
  ],
  manualGuides: [
    {
      id: 'alta',
      title: 'Dar de alta',
      role: 'Recursos Humanos',
      summary: 'Alta paso a paso.',
      steps: [
        { title: 'Abrir', description: 'Abre el alta.', screenshot: shot('alta') },
        { title: 'Guardar', description: 'Guarda.' },
      ],
    },
  ],
};
const SUELTO: Product = {
  ...BASE,
  slug: 'suelto',
  name: 'Suelto',
  userManual: [{ id: 'admin', name: 'Administrador', summary: 'Todo.', steps: [] }],
};
const VACIO: Product = { ...BASE, slug: 'vacio', name: 'Vacío' };
/** Next module of the family, still without a manual. */
const SIN_MANUAL: Product = {
  ...BASE,
  slug: 'demo-nomina',
  moduleName: 'Nómina',
  familySlug: FAMILY.slug,
};
const PRODUCTS = [PERMISOS, SUELTO, VACIO];

const PRODUCTS_SERVICE: Partial<ProductsService> = {
  allProducts: signal(PRODUCTS),
  catalog: signal([]),
  findBySlug: (slug) => PRODUCTS.find((product) => product.slug === slug),
  findFamilyBySlug: (slug) => (slug === FAMILY.slug ? FAMILY : undefined),
  modulesOf: () => [PERMISOS, SIN_MANUAL],
};

describe('ProductManual', () => {
  let fixture: ComponentFixture<ProductManual>;
  let host: HTMLElement;
  let main: HTMLElement;
  let fragment: BehaviorSubject<string | null>;

  function open(slug: string): void {
    fixture = TestBed.createComponent(ProductManual);
    fixture.componentRef.setInput('slug', slug);
    host = fixture.nativeElement;
    main = document.createElement('main');
    main.id = 'main-content';
    main.append(host);
    document.body.append(main);
    fixture.detectChanges();
  }

  const button = (text: string) =>
    [...host.querySelectorAll('button')].find((item) => item.textContent?.trim() === text)!;
  const click = (element: HTMLElement) => {
    element.click();
    fixture.detectChanges();
  };
  const headings = () => [...host.querySelectorAll('h2')].map((item) => item.textContent?.trim());
  const roleSection = (id: string) => host.querySelector<HTMLElement>(`#rol-${id}`)!;

  beforeEach(() => {
    localStorage.clear();
    fragment = new BehaviorSubject<string | null>(null);
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: ProductsService, useValue: PRODUCTS_SERVICE },
        { provide: ActivatedRoute, useValue: { fragment } },
      ],
    });
  });

  afterEach(() => {
    fixture.destroy();
    main.remove();
    localStorage.clear();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('shows the matrix, the common steps, each role and the guides, in that order', () => {
    open(PERMISOS.slug);
    expect(headings()).toEqual([
      'Qué puede hacer cada quien',
      'Para todos los roles',
      'Empleado',
      'Recursos Humanos: permisos',
      'Invitado',
      'Guías paso a paso',
    ]);
    expect(host.querySelector('#comun-entrar-al-sistema')).not.toBeNull();
    expect(host.querySelector('#rol-empleado-pedir')).not.toBeNull();
    expect(host.querySelector('#guia-alta')?.textContent).toContain('Abre el alta.');
    expect(roleSection('rh').textContent).toContain('en preparación para este rol');
  });

  it('names the captures after the family and module, and links to the other modules', () => {
    open(PERMISOS.slug);
    const frame = host.querySelector('app-screenshot-frame');
    expect(frame?.textContent).toContain('Demo ERP › Permisos');
    const modules = TestBed.inject(SidebarService).switcher()?.items;
    expect(modules?.map((item) => item.routerLink)).toEqual([
      ['/productos', 'demo-permisos', 'manual'],
      ['/productos', 'demo-nomina'],
    ]);
  });

  it('leaves out what a standalone product does not have', () => {
    open(SUELTO.slug);
    expect(headings()).toEqual(['Administrador']);
    // A single role: nothing to choose.
    expect(host.querySelector('fieldset')).toBeNull();
    const sidebar = TestBed.inject(SidebarService);
    expect(sidebar.title()).toBe('Suelto');
    expect(sidebar.switcher()).toBeUndefined();
  });

  it('says when the manual is not ready yet', () => {
    open(VACIO.slug);
    expect(host.textContent).toContain('El manual de usuario de este producto está en preparación');
    expect(host.querySelector('fieldset')).toBeNull();
  });

  it('shows the not-found page for an unknown product', () => {
    open('no-existe');
    expect(host.querySelector('app-product-not-found')).not.toBeNull();
    expect(host.querySelector('article')).toBeNull();
  });

  it('marks the chosen role in its section and the sidebar, and clears it when pressed again', () => {
    open(PERMISOS.slug);
    const tags = () =>
      TestBed.inject(SidebarService)
        .items()
        .flatMap((group) => group.children ?? [])
        .filter((item) => item.tag === 'Tu rol')
        .map((item) => item.fragment);
    expect(tags()).toEqual([]);

    click(button('Empleado'));
    expect(button('Empleado').getAttribute('aria-pressed')).toBe('true');
    expect(roleSection('empleado').textContent).toContain('Tu rol');
    expect(roleSection('rh')).toBeNull();
    expect(tags()).toEqual(['rol-empleado']);
    expect(host.querySelector('fieldset a')?.getAttribute('href')).toContain('#rol-empleado');

    click(button('Empleado'));
    expect(button('Empleado').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('fieldset a')).toBeNull();
    expect(tags()).toEqual([]);
  });

  it('shows only what the chosen role needs, and the whole manual again on request', () => {
    open(PERMISOS.slug);
    expect(button('Ver todo').getAttribute('aria-pressed')).toBe('true');
    click(button('Empleado'));
    expect(headings()).toEqual(['Qué puede hacer cada quien', 'Para todos los roles', 'Empleado']);
    expect(host.querySelector('#guia-alta')).toBeNull();
    expect(host.textContent).toContain('Estás viendo solo lo de Empleado');

    click(button('Ver el manual completo'));
    expect(headings()).toContain('Invitado');
    expect(host.querySelector('#guia-alta')).not.toBeNull();
    expect(button('Ver el manual completo')).toBeUndefined();
  });

  it.each([
    { link: 'rol-rh', whole: true },
    { link: 'rol-rh-aprobar', whole: true },
    { link: 'guia-alta', whole: true },
    { link: 'rol-empleado-pedir', whole: false },
    { link: 'comun-entrar-al-sistema', whole: false },
  ])('a link to #$link shows the whole manual: $whole', ({ link, whole }) => {
    fragment.next(link);
    open(PERMISOS.slug);
    click(button('Ver todo'));
    fragment.next(null);
    click(button('Empleado'));
    fragment.next(link);
    fixture.detectChanges();
    expect(roleSection('rh') !== null).toBe(whole);
    // Picking the role again wins over a link already followed.
    if (whole) {
      click(button('Empleado'));
      expect(roleSection('rh')).toBeNull();
    }
  });

  it('opens with only the role the link names, until the reader asks for everything', () => {
    open(PERMISOS.slug);
    fragment.next('rol-empleado');
    fixture.componentRef.setInput('rol', 'empleado');
    fixture.detectChanges();
    expect(button('Empleado').getAttribute('aria-pressed')).toBe('true');
    expect(roleSection('rh')).toBeNull();
    click(button('Ver todo'));
    expect(roleSection('rh')).not.toBeNull();
  });

  it('shows the whole manual when the link names a role that does not exist', () => {
    open(PERMISOS.slug);
    fixture.componentRef.setInput('rol', 'nadie');
    fixture.detectChanges();
    expect(roleSection('rh')).not.toBeNull();
  });

  it('finds the matrix column of the role by its first word', () => {
    open(PERMISOS.slug);
    const manual = fixture.componentInstance as unknown as { myColumn: () => number };
    expect(manual.myColumn()).toBe(-1);
    click(button('Recursos Humanos: permisos'));
    expect(manual.myColumn()).toBe(1);
    click(button('Invitado'));
    expect(manual.myColumn()).toBe(-1);
  });

  it.each([
    { from: '#comun-entrar-al-sistema', alt: 'Captura de entrar' },
    { from: '#rol-empleado', alt: 'Captura de pedir' },
    { from: '#guia-alta', alt: 'Captura de alta' },
  ])('opens and closes the full-screen viewer from $from', ({ from, alt }) => {
    open(PERMISOS.slug);
    click(host.querySelector<HTMLElement>(`${from} button[title="Pantalla completa"]`)!);
    const lightbox = host.querySelector('app-image-lightbox');
    expect(lightbox?.getAttribute('aria-label')).toBe(alt);
    click(lightbox!.querySelector<HTMLElement>('button[aria-label="Cerrar"]')!);
    expect(host.querySelector('app-image-lightbox')).toBeNull();
  });

  describe('print', () => {
    let print: ReturnType<typeof vi.fn>;

    /** jsdom has no `decode`: each test decides how the captures load. */
    function decodeWith(decode: () => Promise<void>): void {
      for (const image of host.querySelectorAll('img')) {
        image.decode = decode;
      }
    }

    beforeEach(() => {
      print = vi.fn();
      vi.stubGlobal('print', print);
      vi.useFakeTimers();
      open(PERMISOS.slug);
    });

    it('loads every capture before opening the dialog, even if one fails', async () => {
      decodeWith(() => Promise.reject(new Error('sin red')));
      click(button('Imprimir o guardar PDF'));
      expect(button('Preparando capturas…').disabled).toBe(true);
      expect(print).not.toHaveBeenCalled();

      await vi.advanceTimersByTimeAsync(0);
      fixture.detectChanges();
      const images = [...host.querySelectorAll('img')];
      expect(images.length).toBeGreaterThan(0);
      expect(images.every((image) => image.loading === 'eager')).toBe(true);
      expect(print).toHaveBeenCalledTimes(1);
      expect(button('Imprimir o guardar PDF').disabled).toBe(false);
    });

    it('waits 15 seconds at most on a slow network', async () => {
      decodeWith(() => new Promise(() => undefined));
      click(button('Imprimir o guardar PDF'));
      await vi.advanceTimersByTimeAsync(14_999);
      expect(print).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(print).toHaveBeenCalledTimes(1);
    });
  });
});
