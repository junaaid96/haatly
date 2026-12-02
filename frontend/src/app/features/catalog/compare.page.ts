import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { CatalogApi } from '../../core/api/catalog.api';
import { Comparison } from '../../core/models';
import { CartActions } from '../../core/state/cart-actions.service';
import { CompareStore } from '../../core/state/compare.store';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-compare-page',
  imports: [RouterLink, CurrencyPipe, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page space-y-8 py-10">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 class="text-4xl font-extrabold">Compare products</h1>
          <p class="text-sm text-ink-500">Side-by-side specs for up to 4 products. Add items with the <ht-icon name="compare" [size]="13" /> button.</p>
        </div>
        @if (store.count()) {
          <button type="button" class="btn-ghost btn-sm" (click)="store.clear()"><ht-icon name="trash" [size]="14" /> Clear all</button>
        }
      </div>
      @if (comparison(); as c) {
        @if (c.products.length) {
          <div class="card overflow-x-auto">
            <table class="table min-w-[720px]">
              <thead>
                <tr>
                  <th class="w-40"></th>
                  @for (p of c.products; track p.id) {
                    <th class="!normal-case">
                      <div class="space-y-2 !tracking-normal">
                        <div class="relative">
                          <img [src]="p.imageUrl" [alt]="p.name" class="aspect-square w-full max-w-44 rounded-2xl object-cover" />
                          <button type="button" class="absolute top-2 left-2 rounded-full bg-white p-1 text-ink-700 shadow" [attr.aria-label]="'Remove ' + p.name" (click)="store.toggle(p.id)">
                            <ht-icon name="x" [size]="14" />
                          </button>
                        </div>
                        <a [routerLink]="['/products', p.slug]" class="block text-sm font-bold text-ink-900 hover:text-brand-600 dark:text-white">{{ p.name }}</a>
                        <p class="text-base font-extrabold text-ink-900 dark:text-white">{{ p.price | currency: 'USD' }}</p>
                        <button type="button" class="btn-primary btn-sm" [disabled]="p.stock <= 0" (click)="cart.quickAdd(p)">Add to cart</button>
                      </div>
                    </th>
                  }
                </tr>
              </thead>
              <tbody>
                @for (row of c.rows; track row.label) {
                  <tr>
                    <td class="font-semibold text-ink-500">{{ row.label }}</td>
                    @for (v of row.values; track $index) {
                      <td>{{ v }}</td>
                    }
                  </tr>
                }
              </tbody>
            </table>
          </div>
        } @else {
          <ht-empty-state icon="compare" title="Nothing to compare yet" message="Tap the compare icon on any product card to add it here.">
            <a routerLink="/products" class="btn-primary mt-2">Browse products</a>
          </ht-empty-state>
        }
      }
    </div>
  `,
})
export class ComparePage {
  protected readonly store = inject(CompareStore);
  protected readonly cart = inject(CartActions);
  private readonly api = inject(CatalogApi);
  private readonly empty: Comparison = { products: [], rows: [] };

  protected readonly comparison = toSignal(
    toObservable(this.store.ids).pipe(
      switchMap((ids) => (ids.length ? this.api.compare(ids).pipe(catchError(() => of(this.empty))) : of(this.empty))),
    ),
  );
}
