import { CurrencyPipe, DatePipe, LowerCasePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, input, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { filter } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { Order } from '../../core/models';
import { NotificationStore } from '../../core/state/notification.store';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';
import { OrderTimelineComponent } from '../../shared/ui/order-timeline';
import { StatusBadgeComponent } from '../../shared/ui/status-badge';

/** Order detail with a live (SSE) status timeline, cancel and return requests. */
@Component({
  selector: 'ht-order-detail-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, LowerCasePipe, IconComponent, StatusBadgeComponent, OrderTimelineComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './order-detail.page.html',
})
export class OrderDetailPage implements OnInit {
  readonly orderNumber = input.required<string>();
  private readonly api = inject(AccountApi);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly notifications = inject(NotificationStore);

  protected readonly order = signal<Order | null>(null);
  protected readonly notFound = signal(false);
  protected readonly flash = signal(false);
  protected readonly returning = signal(false);
  protected readonly returnReason = signal('');
  protected readonly busy = signal(false);
  protected readonly confirmingCancel = signal(false);
  protected readonly canSubmitReturn = computed(() => this.returnReason().trim().length >= 5 && !this.busy());

  ngOnInit() {
    this.load();
    this.notifications.orderUpdates
      .pipe(
        filter((u) => u.orderNumber === this.orderNumber()),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe(() => {
        this.load();
        this.flash.set(true);
        setTimeout(() => this.flash.set(false), 2500);
      });
  }

  load() {
    this.api.order(this.orderNumber()).subscribe({ next: (o) => this.order.set(o), error: () => this.notFound.set(true) });
  }

  cancel() {
    this.busy.set(true);
    this.api.cancelOrder(this.orderNumber()).subscribe({
      next: (o) => {
        this.order.set(o);
        this.busy.set(false);
        this.toast.success('Order cancelled and refunded');
      },
      error: (e) => {
        this.busy.set(false);
        this.toast.error(problemMessage(e));
      },
    });
  }

  submitReturn() {
    if (!this.canSubmitReturn()) return;
    this.busy.set(true);
    this.api.requestReturn(this.orderNumber(), this.returnReason().trim()).subscribe({
      next: (o) => {
        this.order.set(o);
        this.busy.set(false);
        this.returning.set(false);
        this.toast.success('Return requested — we’ll review it shortly');
      },
      error: (e) => {
        this.busy.set(false);
        this.toast.error(problemMessage(e));
      },
    });
  }
}
