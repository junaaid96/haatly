import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CartItem } from '../../core/models';
import { AuthStore } from '../../core/state/auth.store';
import { CartStore, FREE_SHIPPING_THRESHOLD } from '../../core/state/cart.store';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';
import { RecentlyViewedComponent } from '../../shared/ui/recently-viewed';

@Component({
  selector: 'ht-cart-page',
  imports: [RouterLink, CurrencyPipe, IconComponent, EmptyStateComponent, RecentlyViewedComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './cart.page.html',
})
export class CartPage {
  protected readonly store = inject(CartStore);
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly items = computed(() => this.store.cart()?.items ?? []);
  protected readonly freeShippingPct = computed(() => Math.min(100, Math.round((this.store.subtotal() / FREE_SHIPPING_THRESHOLD) * 100)));
  protected readonly hasStockIssue = computed(() => this.items().some((i) => i.quantity > i.stock));

  setQty(item: CartItem, quantity: number) {
    if (quantity < 1) return this.remove(item);
    this.store.update(item.id, Math.min(quantity, item.stock)).subscribe({ error: (e) => this.toast.error(problemMessage(e)) });
  }

  remove(item: CartItem) {
    this.store.remove(item.id).subscribe({
      next: () => this.toast.info(`Removed ${item.productName}`),
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  checkout() {
    if (this.auth.isLoggedIn()) this.router.navigateByUrl('/checkout');
    else this.router.navigate(['/login'], { queryParams: { returnUrl: '/checkout' } });
  }
}
