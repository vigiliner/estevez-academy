import { Routes } from '@angular/router';
import { Shell } from './core/layout/shell/shell';
import { PRODUCTS_ROUTES } from './features/products/products.routes';

// The shell and the list of pages are part of every visit: imported here, they download together
// with the app instead of one after the other. Only the pages themselves are loaded on demand.

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', loadComponent: () => import('./features/home/home').then((m) => m.Home) },
      { path: 'productos', children: PRODUCTS_ROUTES },
      {
        path: '**',
        loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
      },
    ],
  },
];
