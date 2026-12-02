import { inject, Injectable } from '@angular/core';
import { ProductSummary } from '../models';
import { problemMessage } from '../util/errors';
import { CartStore } from './cart.store';
import { ToastService } from './toast.service';

/** User-facing cart commands with feedback (toasts), reused by every feature. */
@Injectable({ providedIn: 'root' })
export class CartActions {
  private readonly cart = inject(CartStore);
  private readonly toast = inject(ToastService);

  quickAdd(product: ProductSummary) {
    if (!product.defaultVariantId) return;
    this.addVariant(product.defaultVariantId, 1, product.name);
  }

  addVariant(variantId: number, quantity: number, name: string) {
    this.cart.add(variantId, quantity).subscribe({
      next: () => this.toast.success(`${name} added to your cart`, { label: 'View cart', link: '/cart' }),
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  addAll(products: ProductSummary[]) {
    const items = products.filter((p) => p.defaultVariantId).map((p) => ({ variantId: p.defaultVariantId!, quantity: 1 }));
    if (!items.length) return;
    this.cart.addMany(items).subscribe({
      next: () => this.toast.success(`${items.length} items added to your cart`, { label: 'View cart', link: '/cart' }),
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
