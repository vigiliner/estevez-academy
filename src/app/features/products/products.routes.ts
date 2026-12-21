import { inject } from '@angular/core';
import { CanMatchFn, Routes } from '@angular/router';
import { ProductsService } from './data/products.service';

/** Matches `/productos/:slug` only when the slug is a product family (e.g. `odoo-erp`). */
const isFamilySlug: CanMatchFn = (_route, segments) =>
  !!inject(ProductsService).findFamilyBySlug(segments[0]?.path ?? '');

export const PRODUCTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./product-list/product-list').then((m) => m.ProductList),
    data: { breadcrumb: 'Productos' },
  },
  // Vigiliner was one product with one manual until it became a family: old links keep working.
  { path: 'vigiliner/manual', redirectTo: 'vigiliner-monitoreo/manual' },
  {
    path: ':slug',
    canMatch: [isFamilySlug],
    loadComponent: () => import('./product-family/product-family').then((m) => m.ProductFamily),
    data: { breadcrumbParam: 'slug' },
  },
  {
    path: ':slug',
    data: { breadcrumbParam: 'slug' },
    children: [
      {
        path: '',
        loadComponent: () => import('./product-detail/product-detail').then((m) => m.ProductDetail),
      },
      {
        path: 'manual',
        loadComponent: () => import('./product-manual/product-manual').then((m) => m.ProductManual),
        data: { breadcrumb: 'Manual de usuario' },
      },
    ],
  },
];
