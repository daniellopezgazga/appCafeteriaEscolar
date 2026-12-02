import { Routes } from '@angular/router';

export const PEDIDOS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pedido-list.page').then((m) => m.PedidoListPage),
  },
  {
    path: 'nuevo',
    loadComponent: () => import('./pedido-form.page').then((m) => m.PedidoFormPage),
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./pedido-form.page').then((m) => m.PedidoFormPage),
  },
  {
    path: ':id/entrega',
    loadComponent: () => import('./pedido-entrega.page').then((m) => m.PedidoEntregaPage),
  },
];
