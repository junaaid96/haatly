import { inject, Injectable } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { AuthResponse } from '../models';
import { AuthStore } from './auth.store';
import { CartStore } from './cart.store';
import { NotificationStore } from './notification.store';
import { WishlistStore } from './wishlist.store';

/** Orchestrates everything that must happen when a session starts or ends (single place, not in components). */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly auth = inject(AuthStore);
  private readonly cart = inject(CartStore);
  private readonly wishlist = inject(WishlistStore);
  private readonly notifications = inject(NotificationStore);

  init() {
    this.auth.refresh();
    if (this.auth.isLoggedIn()) {
      this.cart.load();
      this.afterSignIn(false);
    } else {
      this.cart.load();
    }
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.auth.login(email, password).pipe(tap(() => this.afterSignIn(true)));
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.auth.register(fullName, email, password).pipe(tap(() => this.afterSignIn(true)));
  }

  logout() {
    this.notifications.disconnect();
    this.auth.logout();
    this.wishlist.load();
    this.cart.reset();
  }

  private afterSignIn(mergeCart: boolean) {
    if (mergeCart) this.cart.mergeGuestCart();
    this.wishlist.load();
    this.notifications.load();
    this.notifications.connect();
  }
}
