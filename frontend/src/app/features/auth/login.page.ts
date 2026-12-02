import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IconComponent } from '../../shared/ui/icon';
import { LoginFormComponent } from './login-form';

@Component({
  selector: 'ht-login-page',
  imports: [LoginFormComponent, RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page grid min-h-[70vh] items-center gap-12 py-12 lg:grid-cols-2">
      <div class="hidden space-y-6 lg:block">
        <h1 class="text-5xl leading-tight font-extrabold">Welcome back to <span class="text-brand-600">Haatly</span>.</h1>
        <ul class="space-y-3 text-ink-600 dark:text-ink-300">
          <li class="flex items-center gap-3"><ht-icon name="live" class="text-brand-600" /> Live order tracking with real-time updates</li>
          <li class="flex items-center gap-3"><ht-icon name="price-drop" class="text-brand-600" /> Price-drop and back-in-stock alerts</li>
          <li class="flex items-center gap-3"><ht-icon name="gift" class="text-brand-600" /> Haatly points on every order</li>
          <li class="flex items-center gap-3"><ht-icon name="heart" class="text-brand-600" /> Wishlist synced across devices</li>
        </ul>
        <a routerLink="/admin/login" class="link text-sm">Looking for the admin console? →</a>
      </div>
      <div class="card mx-auto w-full max-w-md p-8">
        <h2 class="mb-1 text-3xl font-extrabold">Sign in</h2>
        <p class="mb-6 text-sm text-ink-500">Explore instantly with a demo account.</p>
        <ht-login-form />
      </div>
    </div>
  `,
})
export class LoginPage {}
