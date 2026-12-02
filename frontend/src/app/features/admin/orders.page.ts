import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, combineLatest, debounceTime, of, switchMap } from 'rxjs';
import { AdminApi } from '../../core/api/admin.api';
import { OrderStatus, OrderSummary, Page } from '../../core/models';
import { statusLabel } from '../../core/util/format';
import { StatusBadgeComponent } from '../../shared/ui/status-badge';

const FILTERS: (OrderStatus | '')[] = ['', 'PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'RETURN_REQUESTED', 'REFUNDED', 'CANCELLED'];

@Component({
  selector: 'ht-admin-orders-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-extrabold">Orders & returns</h1>
      <input class="input !w-64" placeholder="Order # or customer email" [value]="q()" (input)="q.set($any($event.target).value); page.set(0)" aria-label="Search orders" />
    </div>
    <div class="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
      @for (f of filters; track f.value) {
        <button type="button" class="filter-pill shrink-0" [class.filter-pill-on]="status() === f.value" (click)="status.set(f.value); page.set(0)">{{ f.label }}</button>
      }
    </div>
    <div class="card overflow-x-auto">
      <table class="table">
        <thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Items</th><th>Payment</th><th>Status</th><th class="text-right">Total</th></tr></thead>
        <tbody>
          @for (o of result()?.content ?? []; track o.orderNumber) {
            <tr class="hover:bg-ink-50 dark:hover:bg-ink-800/40">
              <td><a [routerLink]="['/admin/orders', o.orderNumber]" class="link font-mono">{{ o.orderNumber }}</a></td>
              <td>{{ o.createdAt | date: 'MMM d, h:mm a' }}</td>
              <td><span class="block font-medium">{{ o.customerName }}</span><span class="text-xs text-ink-500">{{ o.customerEmail }}</span></td>
              <td>{{ o.itemCount }}</td>
              <td class="text-xs">{{ o.paymentStatus }}</td>
              <td><ht-status-badge [status]="o.status" /></td>
              <td class="text-right font-semibold">{{ o.total | currency: 'USD' }}</td>
            </tr>
          } @empty {
            <tr><td colspan="7" class="py-8 text-center text-ink-500">No orders match.</td></tr>
          }
        </tbody>
      </table>
    </div>
    @if (result(); as r) {
      <div class="mt-4 flex items-center justify-between text-sm">
        <span class="text-ink-500">{{ r.totalElements }} orders</span>
        <div class="flex gap-2">
          <button type="button" class="btn-ghost btn-sm" [disabled]="r.page === 0" (click)="page.set(r.page - 1)">Previous</button>
          <button type="button" class="btn-ghost btn-sm" [disabled]="!hasNext()" (click)="page.set(r.page + 1)">Next</button>
        </div>
      </div>
    }
  `,
})
export class AdminOrdersPage implements OnInit {
  readonly filter = input<string>();
  private readonly api = inject(AdminApi);
  protected readonly filters = FILTERS.map((value) => ({ value, label: value ? statusLabel(value) : 'All' }));
  protected readonly status = signal<OrderStatus | ''>('');
  protected readonly q = signal('');
  protected readonly page = signal(0);
  protected readonly result = toSignal(
    combineLatest([toObservable(this.status), toObservable(this.q).pipe(debounceTime(200)), toObservable(this.page)]).pipe(
      switchMap(([s, q, p]) => this.api.orders(s, q, p).pipe(catchError(() => of(null as Page<OrderSummary> | null)))),
    ),
  );
  protected readonly hasNext = computed(() => {
    const r = this.result();
    return !!r && r.page + 1 < r.totalPages;
  });

  ngOnInit() {
    const f = this.filter();
    if (f && FILTERS.includes(f as OrderStatus)) this.status.set(f as OrderStatus);
  }
}
