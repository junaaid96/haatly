import { Routes } from '@angular/router';
import { adminGuard, authGuard, guestGuard } from './core/guards/guards';
import { ShopLayoutComponent } from './layout/shop-layout';

export const routes: Routes = [
  {
    path: 'admin/login',
    title: 'Admin sign in · Haatly',
    loadComponent: () => import('./features/auth/admin-login.page').then((m) => m.AdminLoginPage),
  },
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '',
    component: ShopLayoutComponent,
    children: [
      { path: '', title: 'Haatly — shop smarter', loadComponent: () => import('./features/home/home.page').then((m) => m.HomePage) },
      {
        path: 'products',
        title: 'Shop · Haatly',
        loadComponent: () => import('./features/catalog/product-list.page').then((m) => m.ProductListPage),
      },
      {
        path: 'products/:slug',
        loadComponent: () => import('./features/catalog/product-detail.page').then((m) => m.ProductDetailPage),
      },
      {
        path: 'search',
        title: 'Smart search · Haatly',
        loadComponent: () => import('./features/catalog/smart-search.page').then((m) => m.SmartSearchPage),
      },
      {
        path: 'compare',
        title: 'Compare · Haatly',
        loadComponent: () => import('./features/catalog/compare.page').then((m) => m.ComparePage),
      },
      {
        path: 'bundle',
        title: 'AI bundle builder · Haatly',
        loadComponent: () => import('./features/ai/bundle-builder.page').then((m) => m.BundleBuilderPage),
      },
      { path: 'cart', title: 'Your cart · Haatly', loadComponent: () => import('./features/cart/cart.page').then((m) => m.CartPage) },
      {
        path: 'checkout',
        title: 'Checkout · Haatly',
        canActivate: [authGuard],
        loadComponent: () => import('./features/checkout/checkout.page').then((m) => m.CheckoutPage),
      },
      {
        path: 'order-confirmation/:orderNumber',
        title: 'Order placed · Haatly',
        canActivate: [authGuard],
        loadComponent: () => import('./features/checkout/order-confirmation.page').then((m) => m.OrderConfirmationPage),
      },
      {
        path: 'login',
        title: 'Sign in · Haatly',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPage),
      },
      {
        path: 'register',
        title: 'Create account · Haatly',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/register.page').then((m) => m.RegisterPage),
      },
      {
        path: 'account',
        canActivate: [authGuard],
        loadChildren: () => import('./features/account/account.routes').then((m) => m.ACCOUNT_ROUTES),
      },
      {
        path: '**',
        title: 'Not found · Haatly',
        loadComponent: () => import('./features/not-found.page').then((m) => m.NotFoundPage),
      },
    ],
  },
];
