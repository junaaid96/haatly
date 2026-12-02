import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductSummary } from '../../core/models';
import { IconComponent } from './icon';
import { PriceComponent } from './price';
import { RatingStarsComponent } from './rating-stars';

/** Presentational product tile; all actions are emitted to the parent. */
@Component({
  selector: 'ht-product-card',
  imports: [RouterLink, IconComponent, PriceComponent, RatingStarsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-ink-200/70 bg-white transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-ink-900/5 dark:border-ink-800 dark:bg-ink-900"
    >
      <a [routerLink]="['/products', product().slug]" class="relative block aspect-square overflow-hidden bg-ink-100 dark:bg-ink-800">
        @if (product().imageUrl) {
          <img
            [src]="product().imageUrl"
            [alt]="product().name"
            [attr.loading]="eager() ? 'eager' : 'lazy'"
            [attr.fetchpriority]="eager() ? 'high' : null"
            class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        }
        <div class="absolute top-3 left-3 flex flex-col gap-1.5">
          @if (product().compareAtPrice) {
            <span class="rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-bold text-white">Sale</span>
          }
          @if (outOfStock()) {
            <span class="rounded-full bg-ink-900/80 px-2.5 py-1 text-[11px] font-bold text-white">Sold out</span>
          } @else if (lowStock()) {
            <span class="rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-bold text-white">Only {{ product().stock }} left</span>
          }
        </div>
      </a>
      <div class="absolute top-3 right-3 flex flex-col gap-2">
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 dark:bg-ink-900/90"
          [class.text-rose-600]="wished()"
          [attr.aria-pressed]="wished()"
          aria-label="Toggle wishlist"
          (click)="wish.emit(product())"
        >
          <ht-icon name="heart" [size]="17" [filled]="wished()" />
        </button>
        <button
          type="button"
          class="grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110 dark:bg-ink-900/90"
          [class.text-brand-600]="compared()"
          [attr.aria-pressed]="compared()"
          aria-label="Toggle compare"
          (click)="compare.emit(product())"
        >
          <ht-icon name="compare" [size]="17" />
        </button>
      </div>
      <div class="flex flex-1 flex-col gap-2 p-4">
        <p class="text-[11px] font-semibold tracking-wider text-ink-400 uppercase">
          {{ product().brandName ?? product().categoryName }}
        </p>
        <a [routerLink]="['/products', product().slug]" class="line-clamp-2 font-semibold leading-snug hover:text-brand-600">
          {{ product().name }}
        </a>
        @if (product().ratingCount) {
          <ht-rating-stars [rating]="product().ratingAvg" [count]="product().ratingCount" />
        }
        <div class="mt-auto flex items-end justify-between gap-2 pt-2">
          <ht-price [price]="product().price" [compareAt]="product().compareAtPrice" />
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full bg-ink-900 text-white transition hover:bg-brand-600 disabled:opacity-40 dark:bg-white dark:text-ink-900"
            [disabled]="outOfStock()"
            aria-label="Add to cart"
            (click)="add.emit(product())"
          >
            <ht-icon name="plus" [size]="18" />
          </button>
        </div>
      </div>
    </article>
  `,
})
export class ProductCardComponent {
  readonly product = input.required<ProductSummary>();
  readonly wished = input(false);
  readonly compared = input(false);
  /** Above-the-fold cards load eagerly (LCP). */
  readonly eager = input(false);
  readonly add = output<ProductSummary>();
  readonly wish = output<ProductSummary>();
  readonly compare = output<ProductSummary>();
  protected readonly outOfStock = computed(() => this.product().stock <= 0);
  protected readonly lowStock = computed(() => this.product().stock > 0 && this.product().stock <= 5);
}
