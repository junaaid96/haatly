import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AccountApi } from '../../core/api/account.api';
import { Address } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-addresses-page',
  imports: [ReactiveFormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-3xl font-extrabold">Addresses</h1>
      <button type="button" class="btn-dark btn-sm" (click)="adding.set(!adding())"><ht-icon [name]="adding() ? 'x' : 'plus'" [size]="14" /> {{ adding() ? 'Close' : 'Add address' }}</button>
    </div>
    @if (adding()) {
      <form class="card mb-6 grid gap-3 p-5 sm:grid-cols-2" [formGroup]="form" (ngSubmit)="save()">
        <div><label class="label" for="ad-label">Label</label><input id="ad-label" class="input" formControlName="label" placeholder="Home, Office…" /></div>
        <div><label class="label" for="ad-name">Full name</label><input id="ad-name" class="input" formControlName="fullName" /></div>
        <div><label class="label" for="ad-phone">Phone</label><input id="ad-phone" class="input" formControlName="phone" /></div>
        <div><label class="label" for="ad-l1">Address</label><input id="ad-l1" class="input" formControlName="line1" /></div>
        <div><label class="label" for="ad-city">City</label><input id="ad-city" class="input" formControlName="city" /></div>
        <div><label class="label" for="ad-zip">Postal code</label><input id="ad-zip" class="input" formControlName="postalCode" /></div>
        <div><label class="label" for="ad-country">Country</label><input id="ad-country" class="input" formControlName="country" /></div>
        <label class="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" class="accent-brand-600" formControlName="makeDefault" /> Make default</label>
        @if (form.touched && form.invalid) {
          <p class="field-error sm:col-span-2">Please fill in name, phone, address, city, postal code and country.</p>
        }
        <div class="sm:col-span-2"><button type="submit" class="btn-primary">Save address</button></div>
      </form>
    }
    <div class="grid gap-4 sm:grid-cols-2">
      @for (a of addresses(); track a.id) {
        <article class="card space-y-1 p-5 text-sm">
          <div class="flex items-center justify-between">
            <p class="font-bold">{{ a.label || 'Address' }}</p>
            @if (a.isDefault) {
              <span class="chip !text-[11px]">Default</span>
            }
          </div>
          <p>{{ a.fullName }} · {{ a.phone }}</p>
          <p class="text-ink-500">{{ a.line1 }}, {{ a.city }} {{ a.postalCode }}, {{ a.country }}</p>
          <button type="button" class="pt-2 text-xs text-rose-600 hover:underline" (click)="remove(a)">Delete</button>
        </article>
      } @empty {
        <p class="text-sm text-ink-500">No saved addresses yet. They’re also saved automatically at checkout.</p>
      }
    </div>
  `,
})
export class AddressesPage implements OnInit {
  private readonly api = inject(AccountApi);
  private readonly toast = inject(ToastService);
  protected readonly addresses = signal<Address[]>([]);
  protected readonly adding = signal(false);
  protected readonly form = inject(NonNullableFormBuilder).group({
    label: ['Home'],
    fullName: ['', Validators.required],
    phone: ['', Validators.required],
    line1: ['', Validators.required],
    line2: [''],
    city: ['', Validators.required],
    state: [''],
    postalCode: ['', Validators.required],
    country: ['United States', Validators.required],
    makeDefault: [false],
  });

  ngOnInit() {
    this.reload();
  }

  reload() {
    this.api.addresses().subscribe((a) => this.addresses.set(a));
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.api.createAddress(this.form.getRawValue()).subscribe({
      next: () => {
        this.toast.success('Address saved');
        this.adding.set(false);
        this.form.reset();
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  remove(a: Address) {
    if (a.id === null) return;
    this.api.deleteAddress(a.id).subscribe({
      next: () => {
        this.toast.info('Address deleted');
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
