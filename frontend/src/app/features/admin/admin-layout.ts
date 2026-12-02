import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../../core/state/auth.store';
import { CommandPaletteStore } from '../../core/state/command-palette.store';
import { SessionService } from '../../core/state/session.service';
import { ThemeStore } from '../../core/state/theme.store';
import { IconComponent, IconName } from '../../shared/ui/icon';
import { LogoComponent } from '../../shared/ui/logo';

@Component({
  selector: 'ht-admin-layout',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, IconComponent, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside class="border-b border-ink-200 bg-white p-4 lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0 dark:border-ink-800 dark:bg-ink-900">
        <div class="flex items-center justify-between lg:mb-8">
          <a routerLink="/admin" class="flex items-center gap-2"><ht-logo /><span class="chip !text-[10px]">Admin</span></a>
        </div>
        <nav class="no-scrollbar mt-3 flex gap-1 overflow-x-auto lg:mt-0 lg:flex-col" aria-label="Admin">
          @for (l of links; track l.link) {
            <a [routerLink]="l.link" routerLinkActive="filter-pill-on" [routerLinkActiveOptions]="{ exact: l.exact }" class="filter-pill shrink-0">
              <ht-icon [name]="l.icon" [size]="16" /> {{ l.label }}
            </a>
          }
        </nav>
      </aside>
      <div class="min-w-0">
        <header class="sticky top-0 z-30 flex items-center gap-2 border-b border-ink-200 bg-ink-50/80 px-6 py-3 backdrop-blur dark:border-ink-800 dark:bg-ink-950/80">
          <button type="button" class="btn-ghost btn-sm" (click)="palette.toggle(true)"><ht-icon name="command" [size]="14" /> Command</button>
          <span class="ml-auto text-sm text-ink-500">Signed in as <b>{{ auth.user()?.fullName }}</b></span>
          <button type="button" class="btn-ghost btn-sm !px-2.5" aria-label="Toggle theme" (click)="theme.toggle()"><ht-icon [name]="theme.dark() ? 'sun' : 'moon'" [size]="16" /></button>
          <a routerLink="/" class="btn-ghost btn-sm"><ht-icon name="bag" [size]="14" /> Storefront</a>
          <button type="button" class="btn-dark btn-sm" (click)="session.logout()"><ht-icon name="logout" [size]="14" /> Sign out</button>
        </header>
        <main class="p-6"><router-outlet /></main>
      </div>
    </div>
  `,
})
export class AdminLayoutComponent {
  protected readonly auth = inject(AuthStore);
  protected readonly theme = inject(ThemeStore);
  protected readonly palette = inject(CommandPaletteStore);
  protected readonly session = inject(SessionService);
  protected readonly links: { label: string; link: string; icon: IconName; exact: boolean }[] = [
    { label: 'Dashboard', link: '/admin', icon: 'dashboard', exact: true },
    { label: 'Orders & returns', link: '/admin/orders', icon: 'package', exact: false },
    { label: 'Products', link: '/admin/products', icon: 'bag', exact: false },
    { label: 'Inventory', link: '/admin/inventory', icon: 'package-check', exact: true },
    { label: 'Categories & brands', link: '/admin/catalog', icon: 'tag', exact: true },
    { label: 'Coupons', link: '/admin/coupons', icon: 'coupon', exact: true },
    { label: 'Banners (CMS)', link: '/admin/banners', icon: 'sparkles', exact: true },
    { label: 'Users', link: '/admin/users', icon: 'users', exact: true },
  ];
}
