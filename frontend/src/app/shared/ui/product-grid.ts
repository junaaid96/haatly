import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { ProductSummary } from '../../core/models';
import { CartActions } from '../../core/state/cart-actions.service';
import { CompareStore } from '../../core/state/compare.store';
import { WishlistStore } from '../../core/state/wishlist.store';
import { ProductCardComponent } from './product-card';

/** Smart wrapper that connects product cards to cart, wishlist and compare state. */
@Component({
  selector: 'ht-product-grid',
  imports: [ProductCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-4 sm:gap-5" [class]="columns()">
      @for (p of products(); track p.id; let i = $index) {
        <ht-product-card
          [product]="p"
          [wished]="wishlist.ids().has(p.id)"
          [compared]="compare.ids().includes(p.id)"
          [eager]="i < eagerCount()"
          (add)="cart.quickAdd($event)"
          (wish)="wishlist.toggle($event.id)"
          (compare)="compare.toggle($event.id)"
        />
      }
    </div>
  `,
})
export class ProductGridComponent {
  readonly products = input.required<ProductSummary[]>();
  readonly columns = input('grid-cols-2 md:grid-cols-3 lg:grid-cols-4');
  readonly eagerCount = input(4);
  protected readonly cart = inject(CartActions);
  protected readonly wishlist = inject(WishlistStore);
  protected readonly compare = inject(CompareStore);
}
