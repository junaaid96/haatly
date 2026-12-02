import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AiApi } from '../../core/api/ai.api';
import { Bundle } from '../../core/models';
import { QueryParserHint } from './query-hint';
import { CartActions } from '../../core/state/cart-actions.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';
import { RatingStarsComponent } from '../../shared/ui/rating-stars';

/** "Describe a need + budget → get a cart" — Spring AI structured output with a rule-based fallback. */
@Component({
  selector: 'ht-bundle-builder-page',
  imports: [RouterLink, CurrencyPipe, IconComponent, RatingStarsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './bundle-builder.page.html',
})
export class BundleBuilderPage {
  readonly need = input<string>('');
  private readonly ai = inject(AiApi);
  private readonly cart = inject(CartActions);

  protected readonly text = signal('');
  protected readonly budget = signal(500);
  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly bundle = signal<Bundle | null>(null);
  protected readonly removed = signal<ReadonlySet<number>>(new Set());

  protected readonly items = computed(() => (this.bundle()?.items ?? []).filter((i) => !this.removed().has(i.product.id)));
  protected readonly total = computed(() => this.items().reduce((s, i) => s + i.product.price, 0));
  protected readonly budgetUsedPct = computed(() => Math.min(100, Math.round((this.total() / (this.bundle()?.budget || 1)) * 100)));
  protected readonly ideas = [
    { need: 'Home office setup', budget: 500 },
    { need: 'Gift for a coffee lover', budget: 120 },
    { need: 'Weekend camping trip', budget: 300 },
    { need: 'Gaming setup upgrade', budget: 300 },
    { need: 'Morning fitness routine', budget: 150 },
  ];

  constructor() {
    effect(() => {
      const initial = this.need();
      if (!initial) return;
      untracked(() => {
        const hint = QueryParserHint.budget(initial);
        this.text.set(initial);
        if (hint) this.budget.set(hint);
        this.build();
      });
    });
  }

  pick(idea: { need: string; budget: number }) {
    this.text.set(idea.need);
    this.budget.set(idea.budget);
    this.build();
  }

  build() {
    const need = this.text().trim();
    if (!need || this.loading()) return;
    this.loading.set(true);
    this.error.set(null);
    this.removed.set(new Set());
    this.ai.bundle(need, this.budget()).subscribe({
      next: (b) => {
        this.bundle.set(b);
        this.loading.set(false);
      },
      error: (e) => {
        this.error.set(problemMessage(e));
        this.loading.set(false);
      },
    });
  }

  remove(id: number) {
    this.removed.update((s) => new Set([...s, id]));
  }

  addAll() {
    this.cart.addAll(this.items().map((i) => i.product));
  }
}
