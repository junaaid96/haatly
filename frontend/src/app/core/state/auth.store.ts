import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthApi } from '../api/account.api';
import { AuthResponse, User } from '../models';
import { BrowserStorage } from '../util/browser-storage';

export const DEMO_ACCOUNTS = {
  customer: { email: 'customer@haatly.dev', password: 'Customer@123' },
  admin: { email: 'admin@haatly.dev', password: 'Admin@12345' },
} as const;

/** Holds the signed-in user and JWT; persisted in localStorage (browser only). */
@Injectable({ providedIn: 'root' })
export class AuthStore {
  private readonly api = inject(AuthApi);
  private readonly storage = inject(BrowserStorage);
  private readonly router = inject(Router);

  readonly token = signal<string | null>(this.storage.get<string | null>('ht.token', null));
  readonly user = signal<User | null>(this.storage.get<User | null>('ht.user', null));
  readonly isLoggedIn = computed(() => !!this.token());
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');
  readonly firstName = computed(() => this.user()?.fullName.split(' ')[0] ?? '');

  login(email: string, password: string): Observable<AuthResponse> {
    return this.api.login(email, password).pipe(tap((res) => this.accept(res)));
  }

  register(fullName: string, email: string, password: string): Observable<AuthResponse> {
    return this.api.register(fullName, email, password).pipe(tap((res) => this.accept(res)));
  }

  refresh() {
    if (!this.token()) return;
    this.api.me().subscribe({ next: (u) => this.setUser(u), error: () => this.logout(false) });
  }

  setUser(user: User) {
    this.user.set(user);
    this.storage.set('ht.user', user);
  }

  logout(redirect = true) {
    this.token.set(null);
    this.user.set(null);
    this.storage.remove('ht.token');
    this.storage.remove('ht.user');
    if (redirect) this.router.navigateByUrl('/');
  }

  private accept(res: AuthResponse) {
    this.token.set(res.token);
    this.storage.set('ht.token', res.token);
    this.setUser(res.user);
  }
}
