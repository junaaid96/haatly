import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { Loyalty, OrderSummary } from '../../core/models';
import { AuthStore } from '../../core/state/auth.store';
import { IconComponent } from '../../shared/ui/icon';
import { StatusBadgeComponent } from '../../shared/ui/status-badge';

const TIERS = [
  { name: 'Bronze', from: 0 },
  { name: 'Silver', from: 500 },
  { name: 'Gold', from: 2000 },
];

@Component({
  selector: 'ht-account-overview-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, IconComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <h1 class="text-3xl font-extrabold">Hi {{ auth.firstName() }} 👋</h1>
      @if (loyalty(); as l) {
        <section class="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-ink-900 to-ink-700 p-7 text-white">
          <div class="pointer-events-none absolute -top-16 -right-16 h-60 w-60 rounded-full bg-brand-500/40 blur-3xl"></div>
          <div class="relative grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
            <div class="space-y-1">
              <p class="text-sm text-white/70">Haatly points</p>
              <p class="font-display text-5xl font-extrabold">{{ l.balance }}</p>
              <p class="text-sm text-white/80">Worth {{ l.balanceValue | currency: 'USD' }} at checkout</p>
            </div>
            <div class="text-right">
              <span class="chip !bg-brand-500 !text-white"><ht-icon name="gift" [size]="13" /> {{ l.tier }} member</span>
              <p class="mt-2 text-xs text-white/70">{{ l.lifetimeEarned }} lifetime points</p>
            </div>
          </div>
          <div class="relative mt-6 space-y-2">
            <div class="h-2 overflow-hidden rounded-full bg-white/15"><div class="h-full rounded-full bg-brand-500" [style.width.%]="tierProgress()"></div></div>
            <p class="text-xs text-white/70">{{ nextTierText() }}</p>
          </div>
        </section>
        <section class="card p-6">
          <h2 class="mb-3 font-display text-lg font-bold">Points activity</h2>
          <ul class="divide-y divide-ink-100 dark:divide-ink-800">
            @for (h of l.history; track $index) {
              <li class="flex items-center justify-between py-2.5 text-sm">
                <span>{{ h.reason }} <span class="block text-xs text-ink-400">{{ h.at | date: 'mediumDate' }}</span></span>
                <span class="font-bold" [class]="h.points >= 0 ? 'text-emerald-600' : 'text-rose-600'">{{ h.points >= 0 ? '+' : '' }}{{ h.points }}</span>
              </li>
            } @empty {
              <li class="py-3 text-sm text-ink-500">Place an order to start earning points.</li>
            }
          </ul>
        </section>
      }
      <section class="space-y-3">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-lg font-bold">Recent orders</h2>
          <a routerLink="/account/orders" class="link text-sm">All orders</a>
        </div>
        @for (o of orders(); track o.orderNumber) {
          <a [routerLink]="['/account/orders', o.orderNumber]" class="card flex items-center gap-4 p-4 transition hover:border-brand-300">
            <img [src]="o.firstImage" alt="" class="h-14 w-14 rounded-xl object-cover" />
            <div class="min-w-0 flex-1">
              <p class="font-mono text-sm font-bold">{{ o.orderNumber }}</p>
              <p class="text-xs text-ink-500">{{ o.createdAt | date: 'mediumDate' }} · {{ o.itemCount }} items</p>
            </div>
            <ht-status-badge [status]="o.status" />
            <span class="font-bold">{{ o.total | currency: 'USD' }}</span>
          </a>
        } @empty {
          <p class="text-sm text-ink-500">No orders yet.</p>
        }
      </section>
    </div>
  `,
})
export class AccountOverviewPage {
  private readonly api = inject(AccountApi);
  protected readonly auth = inject(AuthStore);
  protected readonly loyalty = toSignal(this.api.loyalty().pipe(catchError(() => of(null as Loyalty | null))));
  protected readonly orders = toSignal(
    this.api.orders(0).pipe(
      map((p) => p.content.slice(0, 3)),
      catchError(() => of([] as OrderSummary[])),
    ),
    { initialValue: [] as OrderSummary[] },
  );
  protected readonly tierProgress = computed(() => {
    const l = this.loyalty();
    if (!l || !l.nextTierAt) return 100;
    const current = [...TIERS].reverse().find((t) => l.lifetimeEarned >= t.from)?.from ?? 0;
    return Math.round(((l.lifetimeEarned - current) / (l.nextTierAt - current)) * 100);
  });
  protected readonly nextTierText = computed(() => {
    const l = this.loyalty();
    if (!l) return '';
    if (!l.nextTierAt) return 'You’ve reached our top tier — thank you!';
    const next = TIERS.find((t) => t.from === l.nextTierAt)?.name ?? 'the next tier';
    return `${l.nextTierAt - l.lifetimeEarned} more points to ${next}`;
  });
}
