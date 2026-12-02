import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { IconComponent } from './icon';

@Component({
  selector: 'ht-rating-stars',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-1' },
  template: `
    <span class="inline-flex text-amber-500" [attr.aria-label]="label()">
      @for (filled of stars(); track $index) {
        <ht-icon name="star" [size]="size()" [filled]="filled" [class.text-ink-300]="!filled" />
      }
    </span>
    @if (count() !== null) {
      <span class="text-xs text-ink-500 dark:text-ink-400">{{ rating() }} ({{ count() }})</span>
    }
  `,
})
export class RatingStarsComponent {
  readonly rating = input(0);
  readonly count = input<number | null>(null);
  readonly size = input(14);
  protected readonly stars = computed(() => [1, 2, 3, 4, 5].map((i) => this.rating() >= i - 0.25));
  protected readonly label = computed(() => `Rated ${this.rating()} out of 5`);
}
