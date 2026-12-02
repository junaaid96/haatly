import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './admin-layout';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', title: 'Dashboard · Haatly Admin', loadComponent: () => import('./dashboard.page').then((m) => m.DashboardPage) },
      { path: 'products', title: 'Products · Haatly Admin', loadComponent: () => import('./products.page').then((m) => m.AdminProductsPage) },
      { path: 'products/new', title: 'New product · Haatly Admin', loadComponent: () => import('./product-form.page').then((m) => m.ProductFormPage) },
      { path: 'products/:id', title: 'Edit product · Haatly Admin', loadComponent: () => import('./product-form.page').then((m) => m.ProductFormPage) },
      { path: 'inventory', title: 'Inventory · Haatly Admin', loadComponent: () => import('./inventory.page').then((m) => m.InventoryPage) },
      { path: 'catalog', title: 'Categories & brands · Haatly Admin', loadComponent: () => import('./taxonomy.page').then((m) => m.TaxonomyPage) },
      { path: 'orders', title: 'Orders · Haatly Admin', loadComponent: () => import('./orders.page').then((m) => m.AdminOrdersPage) },
      { path: 'orders/:orderNumber', title: 'Order · Haatly Admin', loadComponent: () => import('./order-detail.page').then((m) => m.AdminOrderDetailPage) },
      { path: 'users', title: 'Users · Haatly Admin', loadComponent: () => import('./users.page').then((m) => m.AdminUsersPage) },
      { path: 'coupons', title: 'Coupons · Haatly Admin', loadComponent: () => import('./coupons.page').then((m) => m.AdminCouponsPage) },
      { path: 'banners', title: 'Banners · Haatly Admin', loadComponent: () => import('./banners.page').then((m) => m.AdminBannersPage) },
    ],
  },
];
