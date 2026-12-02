import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { Order } from '../../core/models';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-order-confirmation-page',
  imports: [RouterLink, CurrencyPipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page max-w-2xl py-16">
      <div class="card space-y-6 p-8 text-center">
        <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-500/15">
          <ht-icon name="check" [size]="32" />
        </span>
        <div class="space-y-2">
          <h1 class="text-3xl font-extrabold">Thank you! Your order is placed.</h1>
          <p class="text-ink-500">Order <b class="font-mono">{{ orderNumber() }}</b> — we’ll stream every status change to you live.</p>
        </div>
        @if (order(); as o) {
          <div class="grid grid-cols-3 gap-3 text-sm">
            <div class="rounded-2xl bg-ink-50 p-3 dark:bg-ink-800/60"><p class="text-ink-500">Total</p><p class="font-bold">{{ o.total | currency: 'USD' }}</p></div>
            <div class="rounded-2xl bg-ink-50 p-3 dark:bg-ink-800/60"><p class="text-ink-500">Payment</p><p class="font-bold">{{ o.paymentMethod === 'CARD' ? 'Card •••• ' + o.cardLast4 : 'Cash on delivery' }}</p></div>
            <div class="rounded-2xl bg-ink-50 p-3 dark:bg-ink-800/60"><p class="text-ink-500">Points on delivery</p><p class="font-bold">+{{ o.pointsEarned }}</p></div>
          </div>
        }
        <div class="flex flex-wrap justify-center gap-3">
          <a [routerLink]="['/account/orders', orderNumber()]" class="btn-primary"><ht-icon name="live" [size]="16" /> Track order live</a>
          <a routerLink="/products" class="btn-ghost">Keep shopping</a>
        </div>
      </div>
    </div>
  `,
})
export class OrderConfirmationPage {
  readonly orderNumber = input.required<string>();
  private readonly api = inject(AccountApi);
  protected readonly order = toSignal(
    toObservable(this.orderNumber).pipe(switchMap((n) => this.api.order(n).pipe(catchError(() => of(null as Order | null))))),
  );
}
