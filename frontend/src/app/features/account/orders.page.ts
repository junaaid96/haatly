import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { OrderSummary, Page } from '../../core/models';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { StatusBadgeComponent } from '../../shared/ui/status-badge';

@Component({
  selector: 'ht-orders-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadgeComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-6 text-3xl font-extrabold">My orders</h1>
    @if (result(); as r) {
      @if (r.content.length) {
        <div class="card overflow-x-auto">
          <table class="table">
            <thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Status</th><th class="text-right">Total</th></tr></thead>
            <tbody>
              @for (o of r.content; track o.orderNumber) {
                <tr class="hover:bg-ink-50 dark:hover:bg-ink-800/40">
                  <td><a [routerLink]="['/account/orders', o.orderNumber]" class="link font-mono">{{ o.orderNumber }}</a></td>
                  <td>{{ o.createdAt | date: 'mediumDate' }}</td>
                  <td>{{ o.itemCount }}</td>
                  <td><ht-status-badge [status]="o.status" /></td>
                  <td class="text-right font-semibold">{{ o.total | currency: 'USD' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (r.totalPages > 1) {
          <div class="mt-4 flex justify-between">
            <button type="button" class="btn-ghost btn-sm" [disabled]="r.page === 0" (click)="page.set(r.page - 1)">Previous</button>
            <span class="text-sm text-ink-500">Page {{ r.page + 1 }} of {{ r.totalPages }}</span>
            <button type="button" class="btn-ghost btn-sm" [disabled]="!hasNext()" (click)="page.set(r.page + 1)">Next</button>
          </div>
        }
      } @else {
        <ht-empty-state icon="package" title="No orders yet" message="When you place an order it will show up here with live tracking.">
          <a routerLink="/products" class="btn-primary mt-2">Start shopping</a>
        </ht-empty-state>
      }
    } @else {
      <div class="skeleton h-64"></div>
    }
  `,
})
export class OrdersPage {
  private readonly api = inject(AccountApi);
  protected readonly page = signal(0);
  protected readonly result = toSignal(
    toObservable(this.page).pipe(switchMap((p) => this.api.orders(p).pipe(catchError(() => of(null as Page<OrderSummary> | null))))),
  );
  protected readonly hasNext = computed(() => {
    const r = this.result();
    return !!r && r.page + 1 < r.totalPages;
  });
}
