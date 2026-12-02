import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { ProductSummary } from '../../core/models';
import { CartActions } from '../../core/state/cart-actions.service';
import { WishlistStore } from '../../core/state/wishlist.store';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';
import { ProductGridComponent } from '../../shared/ui/product-grid';

@Component({
  selector: 'ht-wishlist-page',
  imports: [RouterLink, ProductGridComponent, EmptyStateComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-extrabold">Wishlist</h1>
      @if (available().length) {
        <button type="button" class="btn-primary btn-sm" (click)="cart.addAll(available())"><ht-icon name="cart" [size]="14" /> Add all in stock to cart</button>
      }
    </div>
    @if (products(); as list) {
      @if (list.length) {
        <ht-product-grid [products]="list" columns="grid-cols-2 md:grid-cols-3" />
      } @else {
        <ht-empty-state icon="heart" title="Your wishlist is empty" message="Tap the heart on any product to save it for later.">
          <a routerLink="/products" class="btn-primary mt-2">Discover products</a>
        </ht-empty-state>
      }
    } @else {
      <div class="skeleton h-64"></div>
    }
  `,
})
export class WishlistPage {
  private readonly api = inject(AccountApi);
  private readonly wishlist = inject(WishlistStore);
  protected readonly cart = inject(CartActions);
  protected readonly products = toSignal(
    toObservable(this.wishlist.ids).pipe(switchMap(() => this.api.wishlist().pipe(catchError(() => of([] as ProductSummary[]))))),
  );
  protected readonly available = computed(() => (this.products() ?? []).filter((p) => p.stock > 0));
}
