import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminApi } from '../../core/api/admin.api';
import { Order, OrderStatus } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { statusLabel } from '../../core/util/format';
import { OrderTimelineComponent } from '../../shared/ui/order-timeline';
import { StatusBadgeComponent } from '../../shared/ui/status-badge';

@Component({
  selector: 'ht-admin-order-detail-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, ReactiveFormsModule, StatusBadgeComponent, OrderTimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (order(); as o) {
      <div class="space-y-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <a routerLink="/admin/orders" class="text-sm text-ink-500 hover:text-brand-600">← Orders</a>
            <h1 class="font-mono text-2xl font-extrabold">{{ o.orderNumber }}</h1>
            <p class="text-sm text-ink-500">{{ o.customerName }} · {{ o.customerEmail }} · {{ o.createdAt | date: 'medium' }}</p>
          </div>
          <ht-status-badge [status]="o.status" />
        </div>

        <section class="card p-6"><ht-order-timeline [status]="o.status" [events]="o.events" /></section>

        <div class="grid gap-6 xl:grid-cols-[1fr_360px]">
          <div class="space-y-6">
            <section class="card divide-y divide-ink-100 dark:divide-ink-800">
              @for (i of o.items; track i.sku) {
                <div class="flex items-center gap-4 p-4 text-sm">
                  <img [src]="i.imageUrl" alt="" class="h-12 w-12 rounded-lg object-cover" />
                  <span class="flex-1"><b>{{ i.productName }}</b><span class="block text-xs text-ink-500">{{ i.sku }} · {{ i.variantName }}</span></span>
                  <span>{{ i.quantity }} × {{ i.unitPrice | currency: 'USD' }}</span>
                  <span class="w-20 text-right font-semibold">{{ i.lineTotal | currency: 'USD' }}</span>
                </div>
              }
            </section>
            <section class="card p-6">
              <h2 class="mb-3 font-display text-lg font-bold">History</h2>
              <ul class="space-y-2 text-sm">
                @for (e of o.events; track $index) {
                  <li class="flex gap-3"><span class="w-40 shrink-0 text-ink-500">{{ e.at | date: 'MMM d, h:mm a' }}</span><b class="w-36 shrink-0">{{ label(e.status) }}</b><span>{{ e.note }}</span></li>
                }
              </ul>
              @if (o.returnReason) {
                <p class="mt-4 rounded-xl bg-fuchsia-50 p-3 text-sm dark:bg-fuchsia-500/10">Return reason: “{{ o.returnReason }}”</p>
              }
            </section>
          </div>
          <aside class="space-y-6">
            <form class="card space-y-3 p-6" [formGroup]="form" (ngSubmit)="update()">
              <h2 class="font-display text-lg font-bold">Update status</h2>
              @if (o.nextStatuses.length) {
                <select class="input" formControlName="status" aria-label="New status">
                  @for (s of o.nextStatuses; track $index) {
                    <option [value]="s">{{ label(s) }}</option>
                  }
                </select>
                <input class="input" formControlName="trackingNumber" placeholder="Tracking number (optional)" aria-label="Tracking number" />
                <textarea class="input min-h-20" formControlName="note" placeholder="Note to customer (optional)" aria-label="Note"></textarea>
                <button type="submit" class="btn-primary w-full" [disabled]="busy()">Update & notify customer</button>
                <p class="text-xs text-ink-500">Customers see the change instantly via Server-Sent Events.</p>
              } @else {
                <p class="text-sm text-ink-500">This order is final — no further transitions.</p>
              }
            </form>
            <div class="card space-y-2 p-6 text-sm">
              <div class="flex justify-between"><span>Subtotal</span><span>{{ o.subtotal | currency: 'USD' }}</span></div>
              <div class="flex justify-between"><span>Discounts</span><span>−{{ o.discount + o.pointsDiscount | currency: 'USD' }}</span></div>
              <div class="flex justify-between"><span>Shipping</span><span>{{ o.shipping | currency: 'USD' }}</span></div>
              <div class="flex justify-between"><span>Tax</span><span>{{ o.tax | currency: 'USD' }}</span></div>
              <div class="flex justify-between border-t border-ink-100 pt-2 font-bold dark:border-ink-800"><span>Total</span><span>{{ o.total | currency: 'USD' }}</span></div>
              <p class="pt-2 text-xs text-ink-500">{{ o.paymentMethod }} · {{ o.paymentStatus }} @if (o.paymentRef) {· {{ o.paymentRef }}}</p>
            </div>
            <div class="card space-y-1 p-6 text-sm">
              <p class="font-bold">Ship to ({{ o.shippingMethod }})</p>
              <p>{{ o.shippingAddress.fullName }} · {{ o.shippingAddress.phone }}</p>
              <p class="text-ink-500">{{ o.shippingAddress.line1 }}, {{ o.shippingAddress.city }} {{ o.shippingAddress.postalCode }}</p>
            </div>
          </aside>
        </div>
      </div>
    } @else {
      <div class="skeleton h-96"></div>
    }
  `,
})
export class AdminOrderDetailPage implements OnInit {
  readonly orderNumber = input.required<string>();
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly order = signal<Order | null>(null);
  protected readonly busy = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    status: this.fbStatus(),
    note: [''],
    trackingNumber: [''],
  });

  ngOnInit() {
    this.api.order(this.orderNumber()).subscribe((o) => this.accept(o));
  }

  label(s: string) {
    return statusLabel(s);
  }

  update() {
    const { status, note, trackingNumber } = this.form.getRawValue();
    this.busy.set(true);
    this.api.updateOrderStatus(this.orderNumber(), status, note, trackingNumber).subscribe({
      next: (o) => {
        this.accept(o);
        this.busy.set(false);
        this.toast.success(`Order moved to ${statusLabel(o.status)}`);
      },
      error: (e) => {
        this.busy.set(false);
        this.toast.error(problemMessage(e));
      },
    });
  }

  private accept(o: Order) {
    this.order.set(o);
    this.form.reset({ status: o.nextStatuses[0] ?? o.status, note: '', trackingNumber: o.trackingNumber ?? '' });
  }

  private fbStatus() {
    return inject(NonNullableFormBuilder).control<OrderStatus>('PENDING');
  }
}
