import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PRODUCTS_ROUTES } from '../../../features/products/products.routes';
import { SidebarService } from '../sidebar/sidebar.service';
import { Breadcrumbs } from './breadcrumbs';

@Component({ template: '' })
class Blank {}

describe('Breadcrumbs', () => {
  let fixture: ComponentFixture<Breadcrumbs>;
  let host: HTMLElement;
  /** The last crumb drops to a second line. */
  let wraps: boolean;
  let resized: () => void;
  const disconnect = vi.fn();

  beforeEach(() => {
    wraps = false;
    disconnect.mockClear();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        observe = vi.fn();
        disconnect = disconnect;
        constructor(callback: () => void) {
          resized = callback;
        }
      },
    );
    vi.spyOn(HTMLElement.prototype, 'offsetTop', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      return wraps && !this.nextElementSibling ? 30 : 0;
    });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', component: Blank },
          { path: 'productos', children: PRODUCTS_ROUTES },
        ]),
      ],
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function open(url: string): Promise<void> {
    await TestBed.inject(Router).navigateByUrl(url);
    fixture = TestBed.createComponent(Breadcrumbs);
    host = fixture.nativeElement;
    detect();
  }

  function detect(): void {
    fixture.detectChanges();
    fixture.detectChanges();
  }

  const hidden = () => host.querySelector('nav')!.classList.contains('invisible');

  it('stays out of the home page', async () => {
    await open('/');
    expect(host.querySelector('nav')).toBeNull();
    window.dispatchEvent(new Event('resize'));
    expect(host.querySelector('nav')).toBeNull();
  });

  it('links every level except the current page', async () => {
    await open('/productos/odoo-empleados/manual');
    const links = [...host.querySelectorAll('a')].map((item) => item.getAttribute('href'));
    expect(links).toEqual(['/', '/productos/odoo-erp', '/productos/odoo-empleados']);
    const current = host.querySelector('[aria-current="page"]');
    expect(current?.textContent).toBe('Manual de usuario');
  });

  it('hides itself when the trail no longer fits on one line, and comes back', async () => {
    await open('/productos/odoo-empleados/manual');
    expect(hidden()).toBe(false);
    wraps = true;
    resized();
    detect();
    expect(hidden()).toBe(true);
    wraps = false;
    window.dispatchEvent(new Event('resize'));
    detect();
    expect(hidden()).toBe(false);
  });

  it('leaves the section being read out on a phone, so the bar does not come and go', async () => {
    const sidebar = TestBed.inject(SidebarService);
    const child = (label: string) => ({
      label,
      routerLink: ['/productos', 'odoo-empleados', 'manual'],
      fragment: label,
    });
    sidebar.setItems([{ label: 'Por rol', children: [child('uno'), child('dos')] }], 'Manual');
    sidebar.setActiveFragment('dos');
    await open('/productos/odoo-empleados/manual');
    const onPhone = [...host.querySelectorAll('li:not(.max-sm\\:hidden)')];
    expect(onPhone.at(-1)?.textContent).toContain('Manual de usuario');
    expect(host.querySelectorAll('li').length).toBe(onPhone.length + 2);
  });

  it('stops watching its size when it goes away', async () => {
    await open('/productos');
    fixture.destroy();
    expect(disconnect).toHaveBeenCalled();
  });
});
