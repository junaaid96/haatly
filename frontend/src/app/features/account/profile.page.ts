import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthApi } from '../../core/api/account.api';
import { AuthStore } from '../../core/state/auth.store';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';

@Component({
  selector: 'ht-profile-page',
  imports: [ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-6 text-3xl font-extrabold">Profile & security</h1>
    <div class="grid gap-6 lg:grid-cols-2">
      <form class="card space-y-4 p-6" [formGroup]="profile" (ngSubmit)="saveProfile()">
        <h2 class="font-display text-lg font-bold">Profile</h2>
        <div><label class="label" for="p-name">Full name</label><input id="p-name" class="input" formControlName="fullName" /></div>
        <div><label class="label" for="p-phone">Phone</label><input id="p-phone" class="input" formControlName="phone" /></div>
        <div><label class="label" for="p-email">Email</label><input id="p-email" class="input" [value]="auth.user()?.email" disabled /></div>
        <button type="submit" class="btn-primary">Save profile</button>
      </form>
      <form class="card space-y-4 p-6" [formGroup]="password" (ngSubmit)="changePassword()">
        <h2 class="font-display text-lg font-bold">Change password</h2>
        <div><label class="label" for="p-cur">Current password</label><input id="p-cur" type="password" class="input" formControlName="currentPassword" autocomplete="current-password" /></div>
        <div>
          <label class="label" for="p-new">New password</label>
          <input id="p-new" type="password" class="input" formControlName="newPassword" autocomplete="new-password" />
          @if (password.controls.newPassword.touched && password.controls.newPassword.invalid) {
            <p class="field-error">At least 8 characters</p>
          }
        </div>
        <button type="submit" class="btn-dark">Update password</button>
      </form>
    </div>
  `,
})
export class ProfilePage implements OnInit {
  private readonly api = inject(AuthApi);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly auth = inject(AuthStore);
  protected readonly profile = this.fb.group({ fullName: ['', [Validators.required, Validators.maxLength(120)]], phone: [''] });
  protected readonly password = this.fb.group({
    currentPassword: ['', Validators.required],
    newPassword: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit() {
    const u = this.auth.user();
    this.profile.setValue({ fullName: u?.fullName ?? '', phone: u?.phone ?? '' });
  }

  saveProfile() {
    if (this.profile.invalid) return this.profile.markAllAsTouched();
    const { fullName, phone } = this.profile.getRawValue();
    this.api.updateProfile(fullName, phone || null).subscribe({
      next: (u) => {
        this.auth.setUser(u);
        this.toast.success('Profile updated');
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  changePassword() {
    if (this.password.invalid) return this.password.markAllAsTouched();
    const { currentPassword, newPassword } = this.password.getRawValue();
    this.api.changePassword(currentPassword, newPassword).subscribe({
      next: () => {
        this.toast.success('Password changed');
        this.password.reset();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
