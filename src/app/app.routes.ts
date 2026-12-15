import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'customers' },
  {
    path: 'callback',
    title: 'Signing in',
    loadComponent: () => import('./pages/callback.page').then((m) => m.CallbackPage),
  },
  {
    path: 'customers',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        title: 'Customers',
        loadComponent: () =>
          import('./pages/customers/customer-list.page').then((m) => m.CustomerListPage),
      },
      {
        path: 'new',
        title: 'New customer',
        loadComponent: () =>
          import('./pages/customers/customer-form.page').then((m) => m.CustomerFormPage),
      },
      {
        path: ':customerId',
        title: 'Customer',
        loadComponent: () =>
          import('./pages/customers/customer-detail.page').then((m) => m.CustomerDetailPage),
      },
      {
        path: ':customerId/edit',
        title: 'Edit customer',
        loadComponent: () =>
          import('./pages/customers/customer-form.page').then((m) => m.CustomerFormPage),
      },
    ],
  },
  { path: '**', redirectTo: 'customers' },
];
