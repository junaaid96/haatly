import { inject, Injectable, signal } from '@angular/core';
import { AccountApi } from '../api/account.api';
import { AuthStore } from './auth.store';
import { ToastService } from './toast.service';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class WishlistStore {
  private readonly api = inject(AccountApi);
  private readonly auth = inject(AuthStore);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  readonly ids = signal<ReadonlySet<number>>(new Set());

  load() {
    if (!this.auth.isLoggedIn()) {
      this.ids.set(new Set());
      return;
    }
    this.api.wishlistIds().subscribe((ids) => this.ids.set(new Set(ids)));
  }

  has(id: number) {
    return this.ids().has(id);
  }

  toggle(productId: number) {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Sign in to save items to your wishlist');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }
    const wished = this.has(productId);
    const next = new Set(this.ids());
    if (wished) next.delete(productId);
    else next.add(productId);
    this.ids.set(next);
    const req = wished ? this.api.removeFromWishlist(productId) : this.api.addToWishlist(productId);
    req.subscribe({
      next: () => this.toast.success(wished ? 'Removed from wishlist' : 'Saved to wishlist', wished ? undefined : { label: 'View', link: '/account/wishlist' }),
      error: () => this.load(),
    });
  }
}
