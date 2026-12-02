import { computed, inject, Injectable, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { CartApi } from '../api/cart.api';
import { Cart } from '../models';
import { BrowserStorage } from '../util/browser-storage';

export const FREE_SHIPPING_THRESHOLD = 75;

/** Cart state shared by the header badge, cart page, checkout and AI bundle actions. */
@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly api = inject(CartApi);
  private readonly storage = inject(BrowserStorage);

  readonly cart = signal<Cart | null>(null);
  readonly drawerOpen = signal(false);
  readonly count = computed(() => this.cart()?.itemCount ?? 0);
  readonly subtotal = computed(() => this.cart()?.subtotal ?? 0);
  readonly freeShippingLeft = computed(() => Math.max(0, FREE_SHIPPING_THRESHOLD - this.subtotal()));

  guestCartId(): string | null {
    return this.storage.get<string | null>('ht.cart', null);
  }

  rememberCartId(id: string) {
    this.storage.set('ht.cart', id);
  }

  forgetGuestCart() {
    this.storage.remove('ht.cart');
  }

  load() {
    if (!this.storage.isBrowser) return;
    this.api.get().subscribe((c) => this.cart.set(c));
  }

  add(variantId: number, quantity = 1): Observable<Cart> {
    return this.api.add(variantId, quantity).pipe(tap((c) => this.cart.set(c)));
  }

  addMany(items: { variantId: number; quantity: number }[]): Observable<Cart> {
    return this.api.addMany(items).pipe(tap((c) => this.cart.set(c)));
  }

  update(itemId: number, quantity: number) {
    return this.api.update(itemId, quantity).pipe(tap((c) => this.cart.set(c)));
  }

  remove(itemId: number) {
    return this.api.remove(itemId).pipe(tap((c) => this.cart.set(c)));
  }

  /** After sign-in, merge the guest cart into the user's persistent cart. */
  mergeGuestCart() {
    const guest = this.guestCartId();
    if (!guest) {
      this.load();
      return;
    }
    this.api.merge(guest).subscribe({
      next: (c) => {
        this.cart.set(c);
        this.forgetGuestCart();
      },
      error: () => this.load(),
    });
  }

  reset() {
    this.cart.set(null);
    this.forgetGuestCart();
    this.load();
  }
}
