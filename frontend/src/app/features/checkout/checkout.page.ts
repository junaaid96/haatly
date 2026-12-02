import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, debounceTime, of, Subject, switchMap } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { Address, CheckoutRequest, Coupon, PaymentMethod, Quote, ShippingMethod } from '../../core/models';
import { AuthStore } from '../../core/state/auth.store';
import { CartStore } from '../../core/state/cart.store';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { cardExpiryValidator, luhnValidator } from '../../core/util/validators';
import { IconComponent } from '../../shared/ui/icon';

export const SHIPPING_OPTIONS: { value: ShippingMethod; label: string; detail: string }[] = [
  { value: 'STANDARD', label: 'Standard', detail: '3–5 business days · free over $75, otherwise $5.99' },
  { value: 'EXPRESS', label: 'Express', detail: '1–2 business days · $14.99' },
  { value: 'PICKUP', label: 'Store pickup', detail: 'Ready tomorrow at a Haatly pickup point · free' },
];

@Component({
  selector: 'ht-checkout-page',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './checkout.page.html',
})
export class CheckoutPage implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(AccountApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly cart = inject(CartStore);
  protected readonly auth = inject(AuthStore);

  protected readonly shippingOptions = SHIPPING_OPTIONS;
  protected readonly addresses = signal<Address[]>([]);
  protected readonly addressId = signal<number | null>(null);
  protected readonly useNewAddress = computed(() => this.addressId() === null);
  protected readonly quote = signal<Quote | null>(null);
  protected readonly placing = signal(false);
  protected readonly appliedCoupon = signal<string | null>(null);
  protected readonly coupons = toSignal(this.api.activeCoupons().pipe(catchError(() => of([] as Coupon[]))), { initialValue: [] as Coupon[] });

  protected readonly address = this.fb.group({
    label: ['Home'],
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    phone: ['', [Validators.required, Validators.pattern(/^[+\d][\d\s-]{6,}$/)]],
    line1: ['', [Validators.required, Validators.maxLength(200)]],
    line2: [''],
    city: ['', Validators.required],
    state: [''],
    postalCode: ['', [Validators.required, Validators.maxLength(20)]],
    country: ['United States', Validators.required],
    makeDefault: [true],
  });

  protected readonly options = this.fb.group({
    shippingMethod: this.fb.control<ShippingMethod>('STANDARD'),
    couponCode: [''],
    pointsToRedeem: [0, [Validators.min(0)]],
    paymentMethod: this.fb.control<PaymentMethod>('CARD'),
  });

  protected readonly card = this.fb.group({
    holder: ['', Validators.required],
    number: ['4242 4242 4242 4242', [Validators.required, luhnValidator]],
    expiry: ['12/30', [Validators.required, cardExpiryValidator]],
    cvc: ['123', [Validators.required, Validators.pattern(/^\d{3,4}$/)]],
  });

  private readonly quoteRequests = new Subject<void>();
  protected readonly paymentMethod = toSignal(this.options.controls.paymentMethod.valueChanges, { initialValue: 'CARD' as PaymentMethod });
  protected readonly maxPoints = computed(() => {
    const q = this.quote();
    if (!q) return 0;
    const capByOrder = Math.floor((q.subtotal - q.discount) * 0.5 * 100);
    return Math.max(0, Math.min(q.availablePoints, capByOrder));
  });

  ngOnInit() {
    const user = this.auth.user();
    this.address.patchValue({ fullName: user?.fullName ?? '', phone: user?.phone ?? '' });
    this.card.patchValue({ holder: user?.fullName ?? '' });

    this.api.addresses().subscribe((list) => {
      this.addresses.set(list);
      const preferred = list.find((a) => a.isDefault) ?? list[0];
      this.addressId.set(preferred?.id ?? null);
    });

    this.quoteRequests
      .pipe(
        debounceTime(150),
        switchMap(() => {
          const o = this.options.getRawValue();
          return this.api.quote(this.appliedCoupon(), o.shippingMethod, o.pointsToRedeem).pipe(catchError(() => of(null)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((q) => {
        this.quote.set(q);
        if (q && this.appliedCoupon() && !q.couponCode && q.couponMessage) {
          this.toast.error(q.couponMessage);
          this.appliedCoupon.set(null);
        }
      });

    this.options.controls.shippingMethod.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.requote());
    this.options.controls.pointsToRedeem.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.requote());
    this.requote();
  }

  requote() {
    this.quoteRequests.next();
  }

  applyCoupon(code = this.options.controls.couponCode.value) {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    this.options.controls.couponCode.setValue(normalized);
    this.appliedCoupon.set(normalized);
    this.requote();
  }

  removeCoupon() {
    this.appliedCoupon.set(null);
    this.options.controls.couponCode.setValue('');
    this.requote();
  }

  useMaxPoints() {
    this.options.controls.pointsToRedeem.setValue(this.maxPoints());
  }

  placeOrder() {
    const newAddress = this.useNewAddress();
    const isCard = this.options.controls.paymentMethod.value === 'CARD';
    if ((newAddress && this.address.invalid) || (isCard && this.card.invalid)) {
      this.address.markAllAsTouched();
      this.card.markAllAsTouched();
      this.toast.error('Please complete the highlighted fields');
      return;
    }
    const o = this.options.getRawValue();
    const req: CheckoutRequest = {
      addressId: newAddress ? null : this.addressId(),
      address: newAddress ? { ...this.address.getRawValue(), label: this.address.controls.label.value || 'Home' } : null,
      shippingMethod: o.shippingMethod,
      couponCode: this.appliedCoupon(),
      pointsToRedeem: Math.min(o.pointsToRedeem, this.maxPoints()),
      paymentMethod: o.paymentMethod,
      card: isCard ? this.card.getRawValue() : null,
    };
    this.placing.set(true);
    this.api.checkout(req).subscribe({
      next: (order) => {
        this.cart.reset();
        this.auth.refresh();
        this.router.navigate(['/order-confirmation', order.orderNumber]);
      },
      error: (e) => {
        this.placing.set(false);
        this.toast.error(problemMessage(e));
      },
    });
  }

  invalid(group: 'address' | 'card', name: string): boolean {
    const control = group === 'address' ? this.address.get(name) : this.card.get(name);
    return !!control && control.touched && control.invalid;
  }
}
