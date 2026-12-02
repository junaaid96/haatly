import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { discountPercent } from '../../core/util/format';

@Component({
  selector: 'ht-price',
  imports: [CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-baseline gap-2' },
  template: `
    <span class="font-display font-bold" [class]="large() ? 'text-3xl' : 'text-lg'">{{ price() | currency: 'USD' }}</span>
    @if (off()) {
      <span class="text-sm text-ink-400 line-through">{{ compareAt() | currency: 'USD' }}</span>
      <span class="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-500/15 dark:text-rose-300">
        -{{ off() }}%
      </span>
    }
  `,
})
export class PriceComponent {
  readonly price = input.required<number>();
  readonly compareAt = input<number | null>(null);
  readonly large = input(false);
  protected readonly off = computed(() => discountPercent(this.price(), this.compareAt()));
}
