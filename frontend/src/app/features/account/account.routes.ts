import { Routes } from '@angular/router';
import { AccountLayoutComponent } from './account-layout';

export const ACCOUNT_ROUTES: Routes = [
  {
    path: '',
    component: AccountLayoutComponent,
    children: [
      { path: '', title: 'My account · Haatly', loadComponent: () => import('./overview.page').then((m) => m.AccountOverviewPage) },
      { path: 'orders', title: 'My orders · Haatly', loadComponent: () => import('./orders.page').then((m) => m.OrdersPage) },
      { path: 'orders/:orderNumber', title: 'Order · Haatly', loadComponent: () => import('./order-detail.page').then((m) => m.OrderDetailPage) },
      { path: 'wishlist', title: 'Wishlist · Haatly', loadComponent: () => import('./wishlist.page').then((m) => m.WishlistPage) },
      { path: 'alerts', title: 'Alerts · Haatly', loadComponent: () => import('./alerts.page').then((m) => m.AlertsPage) },
      { path: 'addresses', title: 'Addresses · Haatly', loadComponent: () => import('./addresses.page').then((m) => m.AddressesPage) },
      { path: 'notifications', title: 'Notifications · Haatly', loadComponent: () => import('./notifications.page').then((m) => m.NotificationsPage) },
      { path: 'profile', title: 'Profile · Haatly', loadComponent: () => import('./profile.page').then((m) => m.ProfilePage) },
    ],
  },
];
