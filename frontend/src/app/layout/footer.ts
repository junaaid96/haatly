import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../shared/ui/logo';

@Component({
  selector: 'ht-footer',
  imports: [RouterLink, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="mt-24 border-t border-ink-200/70 bg-white dark:border-ink-800 dark:bg-ink-900">
      <div class="container-page grid gap-10 py-14 md:grid-cols-4">
        <div class="space-y-3">
          <ht-logo />
          <p class="max-w-xs text-sm text-ink-500 dark:text-ink-400">
            A modern marketplace inspired by the neighbourhood haat, with an AI shopping assistant that builds your cart for you.
          </p>
        </div>
        @for (col of columns; track col.title) {
          <div>
            <p class="mb-3 text-sm font-bold">{{ col.title }}</p>
            <ul class="space-y-2 text-sm text-ink-500 dark:text-ink-400">
              @for (l of col.links; track l.label) {
                <li><a [routerLink]="l.link" class="hover:text-brand-600">{{ l.label }}</a></li>
              }
            </ul>
          </div>
        }
      </div>
      <div class="border-t border-ink-100 py-5 text-center text-xs text-ink-400 dark:border-ink-800">
        © 2026 Haatly — a demo store. Payments are simulated; no real charges are made.
      </div>
    </footer>
  `,
})
export class FooterComponent {
  protected readonly columns = [
    {
      title: 'Shop',
      links: [
        { label: 'All products', link: '/products' },
        { label: 'AI bundle builder', link: '/bundle' },
        { label: 'Compare products', link: '/compare' },
        { label: 'Smart search', link: '/search' },
      ],
    },
    {
      title: 'Account',
      links: [
        { label: 'My orders', link: '/account/orders' },
        { label: 'Wishlist', link: '/account/wishlist' },
        { label: 'Price alerts', link: '/account/alerts' },
        { label: 'Haatly points', link: '/account' },
      ],
    },
    {
      title: 'Explore the demo',
      links: [
        { label: 'Customer login', link: '/login' },
        { label: 'Admin console', link: '/admin/login' },
        { label: 'Create an account', link: '/register' },
      ],
    },
  ];
}
