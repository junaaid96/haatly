import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApi, CouponRequest } from '../../core/api/admin.api';
import { Coupon } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-admin-coupons-page',
  imports: [ReactiveFormsModule, CurrencyPipe, DatePipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-3xl font-extrabold">Coupons & promotions</h1>
      <button type="button" class="btn-dark btn-sm" (click)="startNew()"><ht-icon name="plus" [size]="14" /> New coupon</button>
    </div>
    @if (editing()) {
      <form class="card mb-6 grid gap-3 p-6 sm:grid-cols-4" [formGroup]="form" (ngSubmit)="save()">
        <div><label class="label" for="cp-code">Code</label><input id="cp-code" class="input uppercase" formControlName="code" /></div>
        <div class="sm:col-span-3"><label class="label" for="cp-desc">Description</label><input id="cp-desc" class="input" formControlName="description" /></div>
        <div>
          <label class="label" for="cp-type">Type</label>
          <select id="cp-type" class="input" formControlName="type"><option value="PERCENT">Percent off</option><option value="FIXED">Fixed amount</option></select>
        </div>
        <div><label class="label" for="cp-val">Value</label><input id="cp-val" type="number" class="input" formControlName="value" /></div>
        <div><label class="label" for="cp-min">Min order ($)</label><input id="cp-min" type="number" class="input" formControlName="minOrder" /></div>
        <div><label class="label" for="cp-max">Max uses</label><input id="cp-max" type="number" class="input" formControlName="maxUses" placeholder="Unlimited" /></div>
        <div><label class="label" for="cp-exp">Expires</label><input id="cp-exp" type="date" class="input" formControlName="expiresAt" /></div>
        <label class="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" class="accent-brand-600" formControlName="active" /> Active</label>
        @if (form.touched && form.invalid) {
          <p class="field-error sm:col-span-4">Code and a positive value are required.</p>
        }
        <div class="flex gap-2 sm:col-span-4">
          <button type="submit" class="btn-primary">Save coupon</button>
          <button type="button" class="btn-ghost" (click)="editing.set(false)">Cancel</button>
        </div>
      </form>
    }
    <div class="card overflow-x-auto">
      <table class="table">
        <thead><tr><th>Code</th><th>Discount</th><th>Min order</th><th>Used</th><th>Expires</th><th>Status</th><th></th></tr></thead>
        <tbody>
          @for (c of coupons(); track c.id) {
            <tr>
              <td><span class="font-mono font-bold">{{ c.code }}</span><span class="block text-xs text-ink-500">{{ c.description }}</span></td>
              <td>{{ c.type === 'PERCENT' ? c.value + '%' : (c.value | currency: 'USD') }}</td>
              <td>{{ c.minOrder | currency: 'USD' }}</td>
              <td>{{ c.usedCount }}{{ c.maxUses ? ' / ' + c.maxUses : '' }}</td>
              <td>{{ c.expiresAt ? (c.expiresAt | date: 'mediumDate') : 'Never' }}</td>
              <td><span class="chip" [class.!bg-emerald-100]="c.active" [class.!text-emerald-700]="c.active">{{ c.active ? 'Active' : 'Inactive' }}</span></td>
              <td class="text-right whitespace-nowrap">
                <button type="button" class="link text-xs" (click)="edit(c)">Edit</button>
                <button type="button" class="ml-3 text-xs text-rose-600 hover:underline" (click)="remove(c)">Delete</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
})
export class AdminCouponsPage implements OnInit {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly coupons = signal<Coupon[]>([]);
  protected readonly editing = signal(false);
  private editId: number | null = null;
  protected readonly form = inject(NonNullableFormBuilder).group({
    code: ['', [Validators.required, Validators.maxLength(40)]],
    description: [''],
    type: ['PERCENT' as Coupon['type']],
    value: [10, [Validators.required, Validators.min(0.01)]],
    minOrder: [0, Validators.min(0)],
    maxUses: [null as number | null],
    expiresAt: [''],
    active: [true],
  });

  ngOnInit() {
    this.reload();
  }

  reload() {
    this.api.coupons().subscribe((c) => this.coupons.set(c));
  }

  startNew() {
    this.editId = null;
    this.form.reset();
    this.editing.set(true);
  }

  edit(c: Coupon) {
    this.editId = c.id;
    this.form.setValue({
      code: c.code,
      description: c.description ?? '',
      type: c.type,
      value: c.value,
      minOrder: c.minOrder ?? 0,
      maxUses: c.maxUses,
      expiresAt: c.expiresAt ? c.expiresAt.slice(0, 10) : '',
      active: c.active,
    });
    this.editing.set(true);
  }

  save() {
    if (this.form.invalid) return this.form.markAllAsTouched();
    const v = this.form.getRawValue();
    const req: CouponRequest = {
      ...v,
      code: v.code.trim().toUpperCase(),
      maxUses: v.maxUses || null,
      expiresAt: v.expiresAt ? new Date(v.expiresAt + 'T23:59:59Z').toISOString() : null,
    };
    const call = this.editId ? this.api.updateCoupon(this.editId, req) : this.api.createCoupon(req);
    call.subscribe({
      next: () => {
        this.toast.success('Coupon saved');
        this.editing.set(false);
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  remove(c: Coupon) {
    this.api.deleteCoupon(c.id).subscribe({
      next: () => {
        this.toast.info(`${c.code} deleted`);
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
