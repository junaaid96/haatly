import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { CatalogApi } from '../../core/api/catalog.api';
import { ProductDetail, ProductSummary, Variant } from '../../core/models';
import { AuthStore } from '../../core/state/auth.store';
import { CartActions } from '../../core/state/cart-actions.service';
import { CompareStore } from '../../core/state/compare.store';
import { RecentlyViewedStore } from '../../core/state/recently-viewed.store';
import { ToastService } from '../../core/state/toast.service';
import { WishlistStore } from '../../core/state/wishlist.store';
import { problemMessage } from '../../core/util/errors';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';
import { PriceComponent } from '../../shared/ui/price';
import { PriceChartComponent } from '../../shared/ui/price-chart';
import { RatingStarsComponent } from '../../shared/ui/rating-stars';
import { RecentlyViewedComponent } from '../../shared/ui/recently-viewed';
import { ReviewsSectionComponent } from './reviews-section';

type DetailState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; product: ProductDetail };

@Component({
  selector: 'ht-product-detail-page',
  imports: [
    RouterLink,
    CurrencyPipe,
    IconComponent,
    PriceComponent,
    PriceChartComponent,
    RatingStarsComponent,
    EmptyStateComponent,
    RecentlyViewedComponent,
    ReviewsSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-detail.page.html',
})
export class ProductDetailPage {
  readonly slug = input.required<string>();

  private readonly catalog = inject(CatalogApi);
  private readonly account = inject(AccountApi);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly toast = inject(ToastService);
  private readonly recent = inject(RecentlyViewedStore);
  protected readonly auth = inject(AuthStore);
  protected readonly cart = inject(CartActions);
  protected readonly wishlist = inject(WishlistStore);
  protected readonly compare = inject(CompareStore);

  private readonly state = toSignal(
    toObservable(this.slug).pipe(
      switchMap((slug) =>
        this.catalog.product(slug).pipe(
          map((product): DetailState => ({ status: 'ready', product })),
          catchError(() => of<DetailState>({ status: 'error' })),
          startWith<DetailState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as DetailState },
  );

  protected readonly status = computed(() => this.state().status);
  protected readonly product = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.product : null;
  });

  protected readonly boughtTogether = toSignal(
    toObservable(this.slug).pipe(switchMap((slug) => this.catalog.boughtTogether(slug).pipe(catchError(() => of([] as ProductSummary[]))))),
    { initialValue: [] as ProductSummary[] },
  );

  protected readonly imageIndex = signal(0);
  protected readonly selectedVariantId = signal<number | null>(null);
  protected readonly quantity = signal(1);
  protected readonly alertTarget = signal<number | null>(null);

  protected readonly variant = computed<Variant | null>(() => {
    const p = this.product();
    if (!p) return null;
    return p.variants.find((v) => v.id === this.selectedVariantId()) ?? p.variants.find((v) => v.stock > 0) ?? p.variants[0] ?? null;
  });
  protected readonly image = computed(() => this.product()?.images[this.imageIndex()] ?? this.product()?.images[0] ?? null);
  protected readonly inStock = computed(() => (this.variant()?.stock ?? 0) > 0);
  protected readonly lowStock = computed(() => this.inStock() && (this.variant()?.stock ?? 0) <= 5);
  protected readonly wished = computed(() => !!this.product() && this.wishlist.ids().has(this.product()!.id));
  protected readonly compared = computed(() => !!this.product() && this.compare.ids().includes(this.product()!.id));
  protected readonly isLowest = computed(() => {
    const p = this.product();
    return !!p && p.priceHistory.length > 1 && p.price <= p.lowest90d;
  });
  protected readonly bundleTotal = computed(
    () => (this.product()?.price ?? 0) + this.boughtTogether().reduce((sum, p) => sum + p.price, 0),
  );
  protected readonly suggestedTarget = computed(() => Math.floor((this.product()?.price ?? 0) * 0.9));

  constructor() {
    effect(() => {
      const p = this.product();
      if (!p) return;
      untracked(() => this.onProductLoaded(p));
    });
  }

  private onProductLoaded(p: ProductDetail) {
      this.imageIndex.set(0);
      this.selectedVariantId.set(null);
      this.quantity.set(1);
      this.alertTarget.set(null);
      this.recent.track(p.id);
      this.title.setTitle(`${p.seoTitle || p.name} · Haatly`);
      this.meta.updateTag({ name: 'description', content: p.seoDescription || p.shortDescription });
  }

  changeQty(delta: number) {
    const max = this.variant()?.stock ?? 1;
    this.quantity.update((q) => Math.min(max, Math.max(1, q + delta)));
  }

  addToCart() {
    const v = this.variant();
    const p = this.product();
    if (v && p) this.cart.addVariant(v.id, this.quantity(), p.name);
  }

  addBundle() {
    const p = this.product();
    if (!p) return;
    const self: ProductSummary[] = this.variant() ? [{ ...this.toSummary(p), defaultVariantId: this.variant()!.id }] : [];
    this.cart.addAll([...self, ...this.boughtTogether()]);
  }

  createAlert(type: 'PRICE_DROP' | 'BACK_IN_STOCK') {
    const p = this.product();
    if (!p) return;
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Sign in to create alerts', { label: 'Sign in', link: '/login' });
      return;
    }
    const target = type === 'PRICE_DROP' ? (this.alertTarget() ?? this.suggestedTarget()) : null;
    this.account.createAlert(p.id, type, target).subscribe({
      next: () =>
        this.toast.success(
          type === 'PRICE_DROP' ? `We'll notify you when it drops to $${target}` : "We'll notify you when it's back in stock",
          { label: 'My alerts', link: '/account/alerts' },
        ),
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  private toSummary(p: ProductDetail): ProductSummary {
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      categoryName: p.category.name,
      categorySlug: p.category.slug,
      brandName: p.brand?.name ?? null,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      imageUrl: p.images[0]?.url ?? null,
      ratingAvg: p.ratingAvg,
      ratingCount: p.ratingCount,
      soldCount: p.soldCount,
      stock: this.variant()?.stock ?? 0,
      featured: p.featured,
      defaultVariantId: this.variant()?.id ?? null,
      tags: p.tags,
    };
  }
}
