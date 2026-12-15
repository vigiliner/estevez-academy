import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { PRODUCTS_ROUTES } from '../../../features/products/products.routes';
import { SidebarService } from '../sidebar/sidebar.service';
import { BreadcrumbService } from './breadcrumb.service';

@Component({ template: '' })
class Blank {}

describe('BreadcrumbService', () => {
  let breadcrumbs: BreadcrumbService;
  let router: Router;
  const labels = () => breadcrumbs.crumbs().map((crumb) => crumb.label);

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', pathMatch: 'full', component: Blank },
          { path: 'productos', children: PRODUCTS_ROUTES },
        ]),
      ],
    });
    router = TestBed.inject(Router);
    breadcrumbs = TestBed.inject(BreadcrumbService);
  });

  it('uses only the site name in the home page', async () => {
    await router.navigateByUrl('/');
    expect(breadcrumbs.pageTitle()).toBe('Estevez Academy');
  });

  it('titles the tab from the most specific to the most general', async () => {
    await router.navigateByUrl('/productos/odoo-empleados/manual');
    const route = labels().slice(1);
    expect(route.length).toBeGreaterThan(2);
    expect(breadcrumbs.pageTitle()).toBe(`${[...route].reverse().join(' · ')} — Estevez Academy`);
    // Reading the title must not flip the trail itself.
    expect(labels().slice(1)).toEqual(route);
  });

  it('adds the section being read, without repeating the page name', async () => {
    await router.navigateByUrl('/productos/odoo-empleados/manual');
    const page = labels().at(-1) ?? '';
    const routerLink = ['/productos', 'odoo-empleados', 'manual'];
    const sidebar = TestBed.inject(SidebarService);
    sidebar.setItems([
      {
        label: page,
        routerLink,
        children: [{ label: 'Dar de alta', routerLink, fragment: 'alta' }],
      },
    ]);
    sidebar.setActiveFragment('alta');
    expect(labels().slice(-2)).toEqual([page, 'Dar de alta']);
    expect(labels().filter((label) => label === page)).toHaveLength(1);
  });
});
