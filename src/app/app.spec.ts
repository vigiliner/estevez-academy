import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';
import { SearchService } from './core/search/search.service';

/**
 * The whole app with its real routes and content: every kind of page opens and is complete. Whole
 * manuals take a few seconds when all the suites run at once, so it has more time than the rest.
 */
describe('App', { timeout: 20_000 }, () => {
  let fixture: ComponentFixture<App>;
  let host: HTMLElement;
  let scrolledTo: string[];

  beforeEach(() => {
    localStorage.clear();
    scrolledTo = [];
    const observer = class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    };
    vi.stubGlobal('ResizeObserver', observer);
    vi.stubGlobal('IntersectionObserver', observer);
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    Element.prototype.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolledTo.push(this.id);
    };
    TestBed.configureTestingModule({ providers: appConfig.providers });
    fixture = TestBed.createComponent(App);
    host = fixture.nativeElement;
    document.body.append(host);
  });

  afterEach(() => {
    fixture.destroy();
    Reflect.deleteProperty(Element.prototype, 'scrollTo');
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  async function open(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    await fixture.whenStable();
  }

  it.each([
    { url: '/', heading: 'Aprende a usar las herramientas', tab: 'Estevez Academy' },
    { url: '/productos', heading: 'Productos', tab: 'Productos — Estevez Academy' },
    { url: '/productos/odoo-erp', heading: 'Odoo ERP', tab: 'Odoo ERP — Estevez Academy' },
    { url: '/productos/vigiliner', heading: 'Vigiliner', tab: 'Vigiliner — Estevez Academy' },
    {
      url: '/productos/vigiliner-monitoreo',
      heading: 'Monitoreo',
      tab: 'Monitoreo · Vigiliner',
    },
    {
      url: '/productos/vigiliner/manual',
      heading: 'Manual de usuario',
      tab: 'Manual de usuario · Monitoreo · Vigiliner',
    },
    {
      url: '/productos/vigiliner-taller',
      heading: 'Taller Mecánico',
      tab: 'Taller Mecánico · Vigiliner',
    },
    { url: '/productos/odoo-empleados', heading: 'Empleados', tab: 'Empleados · Odoo ERP' },
    {
      url: '/productos/odoo-empleados/manual',
      heading: 'Manual de usuario',
      tab: 'Manual de usuario · Empleados · Odoo ERP',
    },
    { url: '/productos/no-existe', heading: 'No encontramos ese producto', tab: 'no-existe' },
    { url: '/no/existe', heading: 'Esta página no existe', tab: 'Estevez Academy' },
  ])('opens $url with its heading, its menu and its tab title', async ({ url, heading, tab }) => {
    await open(url);
    expect(host.querySelectorAll('h1')).toHaveLength(1);
    expect(host.querySelector('h1')?.textContent).toContain(heading);
    expect(TestBed.inject(Title).getTitle()).toContain(tab);
    expect(host.querySelectorAll('app-sidebar a').length).toBeGreaterThan(0);
  });

  it.each(['/', '/productos'])('brings the searched product to view in %s', async (url) => {
    await open(url);
    expect(scrolledTo).toEqual([]);
    const search = TestBed.inject(SearchService);
    search.setActiveTerm('vigiliner');
    await fixture.whenStable();
    expect(scrolledTo).toEqual(['product-card-vigiliner']);
    // A module has no card of its own: its family's card is the one shown.
    search.setActiveTerm('asistencia');
    await fixture.whenStable();
    expect(scrolledTo).toEqual(['product-card-vigiliner', 'product-card-odoo-erp']);
  });
});
