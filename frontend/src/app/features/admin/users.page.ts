import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, combineLatest, debounceTime, of, switchMap } from 'rxjs';
import { AdminApi } from '../../core/api/admin.api';
import { Page, User } from '../../core/models';
import { AuthStore } from '../../core/state/auth.store';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';

@Component({
  selector: 'ht-admin-users-page',
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-extrabold">Users</h1>
      <input class="input !w-64" placeholder="Search name or email" [value]="q()" (input)="q.set($any($event.target).value)" aria-label="Search users" />
    </div>
    <div class="card overflow-x-auto">
      <table class="table">
        <thead><tr><th>User</th><th>Joined</th><th>Points</th><th>Role</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (u of result()?.content ?? []; track u.id) {
            <tr>
              <td><span class="block font-semibold">{{ u.fullName }}</span><span class="text-xs text-ink-500">{{ u.email }}</span></td>
              <td>{{ u.createdAt | date: 'mediumDate' }}</td>
              <td>{{ u.loyaltyPoints }}</td>
              <td>
                <select class="input !w-32 !py-1.5" [value]="u.role" [disabled]="u.id === me()" (change)="setRole(u, $any($event.target).value)" [attr.aria-label]="'Role of ' + u.email">
                  <option value="CUSTOMER" [selected]="u.role === 'CUSTOMER'">Customer</option>
                  <option value="ADMIN" [selected]="u.role === 'ADMIN'">Admin</option>
                </select>
              </td>
              <td><span class="chip" [class.!bg-emerald-100]="u.enabled" [class.!text-emerald-700]="u.enabled">{{ u.enabled ? 'Active' : 'Disabled' }}</span></td>
              <td class="text-right">
                @if (u.id !== me()) {
                  <button type="button" class="text-xs hover:underline" [class]="u.enabled ? 'text-rose-600' : 'text-emerald-600'" (click)="toggle(u)">{{ u.enabled ? 'Disable' : 'Enable' }}</button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminUsersPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  private readonly auth = inject(AuthStore);
  protected readonly me = () => this.auth.user()?.id;
  protected readonly q = signal('');
  private readonly reload = signal(0);
  protected readonly result = toSignal(
    combineLatest([toObservable(this.q).pipe(debounceTime(200)), toObservable(this.reload)]).pipe(
      switchMap(([q]) => this.api.users(q).pipe(catchError(() => of(null as Page<User> | null)))),
    ),
  );

  setRole(u: User, role: string) {
    this.api.setRole(u.id, role).subscribe({
      next: () => {
        this.toast.success(`${u.fullName} is now ${role.toLowerCase()}`);
        this.reload.update((n) => n + 1);
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  toggle(u: User) {
    this.api.setEnabled(u.id, !u.enabled).subscribe({
      next: () => {
        this.toast.success(`${u.fullName} ${u.enabled ? 'disabled' : 'enabled'}`);
        this.reload.update((n) => n + 1);
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
