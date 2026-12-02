import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { SessionService } from '../../core/state/session.service';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';

export function passwordsMatch(group: AbstractControl): ValidationErrors | null {
  return group.get('password')?.value === group.get('confirm')?.value ? null : { mismatch: true };
}

@Component({
  selector: 'ht-register-page',
  imports: [ReactiveFormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page flex min-h-[70vh] items-center justify-center py-12">
      <div class="card w-full max-w-md p-8">
        <h1 class="mb-1 text-3xl font-extrabold">Create your account</h1>
        <p class="mb-6 text-sm text-ink-500">Get 100 welcome points, wishlists and live order tracking.</p>
        <form class="space-y-4" [formGroup]="form" (ngSubmit)="submit()">
          <div>
            <label class="label" for="r-name">Full name</label>
            <input id="r-name" class="input" formControlName="fullName" autocomplete="name" />
            @if (form.controls.fullName.touched && form.controls.fullName.invalid) {
              <p class="field-error">Please enter your name</p>
            }
          </div>
          <div>
            <label class="label" for="r-email">Email</label>
            <input id="r-email" class="input" type="email" formControlName="email" autocomplete="email" />
            @if (form.controls.email.touched && form.controls.email.invalid) {
              <p class="field-error">Enter a valid email</p>
            }
          </div>
          <div>
            <label class="label" for="r-pass">Password</label>
            <input id="r-pass" class="input" type="password" formControlName="password" autocomplete="new-password" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <p class="field-error">At least 8 characters with a letter and a number</p>
            }
          </div>
          <div>
            <label class="label" for="r-confirm">Confirm password</label>
            <input id="r-confirm" class="input" type="password" formControlName="confirm" autocomplete="new-password" />
            @if (form.controls.confirm.touched && form.hasError('mismatch')) {
              <p class="field-error">Passwords don’t match</p>
            }
          </div>
          @if (error()) {
            <p class="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300" role="alert">{{ error() }}</p>
          }
          <button type="submit" class="btn-primary w-full !py-3" [disabled]="busy()">{{ busy() ? 'Creating…' : 'Create account' }}</button>
          <p class="text-center text-sm text-ink-500">Already have an account? <a routerLink="/login" class="link">Sign in</a></p>
        </form>
      </div>
    </div>
  `,
})
export class RegisterPage {
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  protected readonly busy = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = inject(NonNullableFormBuilder).group(
    {
      fullName: ['', [Validators.required, Validators.maxLength(120)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d).+$/)]],
      confirm: ['', Validators.required],
    },
    { validators: passwordsMatch },
  );

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { fullName, email, password } = this.form.getRawValue();
    this.busy.set(true);
    this.session.register(fullName, email, password).subscribe({
      next: () => {
        this.toast.success('Welcome to Haatly! 100 bonus points added.');
        this.router.navigateByUrl(this.route.snapshot.queryParamMap.get('returnUrl') || '/account');
      },
      error: (e) => {
        this.busy.set(false);
        this.error.set(problemMessage(e));
      },
    });
  }
}
