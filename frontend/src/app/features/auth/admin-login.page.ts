import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LogoComponent } from '../../shared/ui/logo';
import { LoginFormComponent } from './login-form';

@Component({
  selector: 'ht-admin-login-page',
  imports: [LoginFormComponent, RouterLink, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid min-h-screen lg:grid-cols-2">
      <div class="relative hidden overflow-hidden bg-ink-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div class="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand-600/40 blur-3xl"></div>
        <a routerLink="/" class="relative"><ht-logo /></a>
        <div class="relative space-y-4">
          <p class="chip !bg-white/10 !text-white">Admin console</p>
          <h1 class="text-5xl leading-tight font-extrabold">Run the whole haat<br />from one screen.</h1>
          <p class="max-w-md text-ink-300">Sales analytics, abandoned carts, inventory, orders, coupons, banners, users — plus AI-written product copy and SEO.</p>
        </div>
        <p class="relative text-xs text-ink-400">Demo data resets whenever the database is recreated.</p>
      </div>
      <div class="flex items-center justify-center p-6">
        <div class="w-full max-w-md space-y-6">
          <a routerLink="/" class="lg:hidden"><ht-logo /></a>
          <div>
            <h2 class="text-3xl font-extrabold">Admin sign in</h2>
            <p class="text-sm text-ink-500">Use the demo admin — or try the demo customer to see role-based access.</p>
          </div>
          <ht-login-form [adminMode]="true" />
          <a routerLink="/" class="link block text-center text-sm">← Back to the store</a>
        </div>
      </div>
    </div>
  `,
})
export class AdminLoginPage {}
