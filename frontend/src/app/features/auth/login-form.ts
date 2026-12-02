import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { User } from '../../core/models';
import { DEMO_ACCOUNTS } from '../../core/state/auth.store';
import { SessionService } from '../../core/state/session.service';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';

type DemoKind = keyof typeof DEMO_ACCOUNTS;

/** Shared sign-in form with one-click demo logins (used by storefront and admin login pages). */
@Component({
  selector: 'ht-login-form',
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-3">
      <p class="label !mb-0">One-click demo login</p>
      <div class="grid gap-2 sm:grid-cols-2">
        <button type="button" class="demo-btn" data-testid="demo-customer" [disabled]="busy()" (click)="demo('customer')">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand-100 text-brand-700 dark:bg-brand-500/15 dark:text-brand-300"><ht-icon name="user" [size]="18" /></span>
          <span class="text-left"><span class="block text-sm font-bold">Demo customer</span><span class="text-xs text-ink-500">Ayesha · orders, points</span></span>
        </button>
        <button type="button" class="demo-btn" data-testid="demo-admin" [disabled]="busy()" (click)="demo('admin')">
          <span class="grid h-9 w-9 place-items-center rounded-xl bg-ink-900 text-white dark:bg-white dark:text-ink-900"><ht-icon name="dashboard" [size]="18" /></span>
          <span class="text-left"><span class="block text-sm font-bold">Demo admin</span><span class="text-xs text-ink-500">Full admin console</span></span>
        </button>
      </div>
    </div>
    <div class="my-6 flex items-center gap-3 text-xs text-ink-400"><span class="h-px flex-1 bg-ink-200 dark:bg-ink-800"></span>or sign in with email<span class="h-px flex-1 bg-ink-200 dark:bg-ink-800"></span></div>
    <form class="space-y-4" [formGroup]="form" (ngSubmit)="submit()">
      <div>
        <label class="label" for="login-email">Email</label>
        <input id="login-email" class="input" type="email" formControlName="email" autocomplete="email" />
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <p class="field-error">Enter a valid email</p>
        }
      </div>
      <div>
        <label class="label" for="login-password">Password</label>
        <input id="login-password" class="input" type="password" formControlName="password" autocomplete="current-password" />
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <p class="field-error">Password is required</p>
        }
      </div>
      @if (error()) {
        <p class="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{{ error() }}</p>
      }
      <button type="submit" class="btn-primary w-full !py-3" [disabled]="busy()">{{ busy() ? 'Signing in…' : 'Sign in' }}</button>
      @if (!adminMode()) {
        <p class="text-center text-sm text-ink-500">New to Haatly? <a routerLink="/register" class="link" [queryParams]="{ returnUrl: returnUrl() }">Create an account</a></p>
      }
    </form>
  `,
})
export class LoginFormComponent {
  /** On the admin login page, customers are sent to the storefront and admins to /admin. */
  readonly adminMode = input(false);

  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);

  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly returnUrl = signal<string | null>(this.route.snapshot.queryParamMap.get('returnUrl'));

  protected readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  demo(kind: DemoKind) {
    this.form.setValue({ ...DEMO_ACCOUNTS[kind] });
    this.submit();
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.busy.set(true);
    this.error.set(null);
    this.session.login(email, password).subscribe({
      next: ({ user }) => {
        this.toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`);
        this.router.navigateByUrl(this.destination(user));
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(problemMessage(e, 'Invalid email or password'));
      },
    });
  }

  private destination(user: User): string {
    const back = this.returnUrl();
    const isAdmin = user.role === 'ADMIN';
    if (back && (!back.startsWith('/admin') || isAdmin)) return back;
    if (this.adminMode() || isAdmin) return isAdmin ? '/admin' : '/account';
    return '/account';
  }
}
