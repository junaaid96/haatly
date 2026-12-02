import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { AiApi } from '../../core/api/ai.api';
import { SmartSearchResult } from '../../core/models';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';
import { ProductGridComponent } from '../../shared/ui/product-grid';

type SearchState = { status: 'idle' | 'loading' | 'error' } | { status: 'ready'; result: SmartSearchResult };

/** Natural-language search: pgvector semantic similarity with a keyword fallback. */
@Component({
  selector: 'ht-smart-search-page',
  imports: [CurrencyPipe, IconComponent, ProductGridComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container-page space-y-8 py-10">
      <div class="mx-auto max-w-3xl space-y-4 text-center">
        <span class="chip !bg-brand-100 !text-brand-700 dark:!bg-brand-500/15 dark:!text-brand-300"><ht-icon name="sparkles" [size]="13" /> Semantic search</span>
        <h1 class="text-4xl font-extrabold">Search the way you talk</h1>
        <p class="text-ink-500">Try “something to keep my coffee hot on the go under $40” — we match meaning, not just keywords.</p>
        <form class="card flex items-center gap-2 !rounded-full p-1.5" (submit)="$event.preventDefault(); submit()">
          <ht-icon name="search" class="ml-3 text-ink-400" />
          <input class="flex-1 bg-transparent px-2 py-2.5 outline-none" [value]="draft()" (input)="draft.set($any($event.target).value)" placeholder="Describe what you’re looking for" aria-label="Search" />
          <button type="submit" class="btn-primary">Search</button>
        </form>
        <div class="flex flex-wrap justify-center gap-2">
          @for (e of examples; track e) {
            <button type="button" class="chip" (click)="draft.set(e); submit()">{{ e }}</button>
          }
        </div>
      </div>

      @switch (state().status) {
        @case ('loading') {
          <div class="grid grid-cols-2 gap-5 md:grid-cols-4">
            @for (i of [1, 2, 3, 4]; track i) {
              <div class="skeleton aspect-[3/4]"></div>
            }
          </div>
        }
        @case ('error') {
          <ht-empty-state icon="alert" title="Search is unavailable" message="The API could not be reached. Is the backend running?" />
        }
        @case ('ready') {
          @if (result(); as r) {
            <div class="flex flex-wrap items-center gap-2 text-sm">
              <span class="chip" [class.!bg-emerald-100]="r.mode === 'semantic'" [class.!text-emerald-700]="r.mode === 'semantic'">
                {{ r.mode === 'semantic' ? 'AI semantic match' : 'Keyword match (AI offline)' }}
              </span>
              <span class="text-ink-500">Understood as “{{ r.interpretedQuery }}”</span>
              @if (r.maxPrice) {
                <span class="chip">Under {{ r.maxPrice | currency: 'USD' : 'symbol' : '1.0-0' }}</span>
              }
            </div>
            @if (r.products.length) {
              <ht-product-grid [products]="r.products" />
            } @else {
              <ht-empty-state icon="search" title="Nothing matched" message="Try different words or a higher budget." />
            }
          }
        }
      }
    </div>
  `,
})
export class SmartSearchPage {
  readonly q = input<string>('');
  private readonly ai = inject(AiApi);
  private readonly router = inject(Router);

  protected readonly draft = signal('');
  protected readonly examples = ['cozy gift for a tea lover', 'quiet keyboard for late night work', 'gear for a rainy hike under $150', 'something to keep coffee hot'];

  protected readonly state = toSignal(
    toObservable(this.q).pipe(
      switchMap((q) => {
        this.draft.set(q ?? '');
        if (!q?.trim()) return of<SearchState>({ status: 'idle' });
        return this.ai.search(q).pipe(
          map((result): SearchState => ({ status: 'ready', result })),
          catchError(() => of<SearchState>({ status: 'error' })),
          startWith<SearchState>({ status: 'loading' }),
        );
      }),
    ),
    { initialValue: { status: 'idle' } as SearchState },
  );
  protected readonly result = computed(() => {
    const s = this.state();
    return s.status === 'ready' ? s.result : null;
  });

  submit() {
    const q = this.draft().trim();
    if (q) this.router.navigate([], { queryParams: { q } });
  }
}
