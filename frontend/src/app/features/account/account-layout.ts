import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../../core/state/auth.store';
import { IconComponent, IconName } from '../../shared/ui/icon';

@Component({
  selector: 'ht-account-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page grid gap-8 py-10 lg:grid-cols-[240px_1fr]">
      <aside class="space-y-4">
        <div class="flex items-center gap-3">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-lg font-bold text-white">{{ auth.user()?.fullName?.charAt(0) }}</span>
          <div class="min-w-0">
            <p class="truncate font-bold">{{ auth.user()?.fullName }}</p>
            <p class="truncate text-xs text-ink-500">{{ auth.user()?.email }}</p>
          </div>
        </div>
        <nav class="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col" aria-label="Account">
          @for (l of links; track l.link) {
            <a [routerLink]="l.link" routerLinkActive="filter-pill-on" [routerLinkActiveOptions]="{ exact: l.exact }" class="filter-pill shrink-0">
              <ht-icon [name]="l.icon" [size]="16" /> {{ l.label }}
            </a>
          }
        </nav>
      </aside>
      <section class="min-w-0"><router-outlet /></section>
    </div>
  `,
})
export class AccountLayoutComponent {
  protected readonly auth = inject(AuthStore);
  protected readonly links: { label: string; link: string; icon: IconName; exact: boolean }[] = [
    { label: 'Overview', link: '/account', icon: 'gift', exact: true },
    { label: 'Orders', link: '/account/orders', icon: 'package', exact: false },
    { label: 'Wishlist', link: '/account/wishlist', icon: 'heart', exact: true },
    { label: 'Alerts', link: '/account/alerts', icon: 'price-drop', exact: true },
    { label: 'Addresses', link: '/account/addresses', icon: 'pin', exact: true },
    { label: 'Notifications', link: '/account/notifications', icon: 'bell', exact: true },
    { label: 'Profile & security', link: '/account/profile', icon: 'user', exact: true },
  ];
}
