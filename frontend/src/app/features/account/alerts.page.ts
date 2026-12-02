import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AccountApi } from '../../core/api/account.api';
import { ProductAlert } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-alerts-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-2 text-3xl font-extrabold">Price & stock alerts</h1>
    <p class="mb-6 text-sm text-ink-500">We check every price change and restock, and notify you instantly (in-app, live).</p>
    @if (alerts(); as list) {
      <div class="space-y-3">
        @for (a of list; track a.id) {
          <article class="card flex flex-wrap items-center gap-4 p-4">
            <img [src]="a.product.imageUrl" [alt]="a.product.name" class="h-16 w-16 rounded-xl object-cover" />
            <div class="min-w-0 flex-1">
              <a [routerLink]="['/products', a.product.slug]" class="font-semibold hover:text-brand-600">{{ a.product.name }}</a>
              <p class="text-sm text-ink-500">
                @if (a.type === 'PRICE_DROP') {
                  <ht-icon name="price-drop" [size]="14" /> Notify at {{ a.targetPrice | currency: 'USD' }} · now {{ a.product.price | currency: 'USD' }}
                } @else {
                  <ht-icon name="bell" [size]="14" /> Back-in-stock alert · {{ a.product.stock > 0 ? 'in stock now' : 'still sold out' }}
                }
              </p>
            </div>
            @if (a.triggeredAt) {
              <span class="chip !bg-emerald-100 !text-emerald-700 dark:!bg-emerald-500/15 dark:!text-emerald-300">Triggered {{ a.triggeredAt | date: 'MMM d' }}</span>
            } @else {
              <span class="chip">Watching</span>
            }
            <button type="button" class="btn-ghost btn-sm" [attr.aria-label]="'Delete alert for ' + a.product.name" (click)="remove(a)"><ht-icon name="trash" [size]="14" /></button>
          </article>
        } @empty {
          <ht-empty-state icon="price-drop" title="No alerts yet" message="Open any product and set a target price, or ask to be told when a sold-out item returns.">
            <a routerLink="/products" class="btn-primary mt-2">Browse products</a>
          </ht-empty-state>
        }
      </div>
    } @else {
      <div class="skeleton h-48"></div>
    }
  `,
})
export class AlertsPage implements OnInit {
  private readonly api = inject(AccountApi);
  private readonly toast = inject(ToastService);
  protected readonly alerts = signal<ProductAlert[] | null>(null);

  ngOnInit() {
    this.api.alerts().subscribe({ next: (a) => this.alerts.set(a), error: () => this.alerts.set([]) });
  }

  remove(alert: ProductAlert) {
    this.api.deleteAlert(alert.id).subscribe({
      next: () => {
        this.alerts.update((list) => (list ?? []).filter((a) => a.id !== alert.id));
        this.toast.info('Alert removed');
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
