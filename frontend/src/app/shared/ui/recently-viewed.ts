import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { catchError, of, switchMap } from 'rxjs';
import { CatalogApi } from '../../core/api/catalog.api';
import { ProductSummary } from '../../core/models';
import { RecentlyViewedStore } from '../../core/state/recently-viewed.store';
import { ProductGridComponent } from './product-grid';

/** "Recently viewed" strip backed by a localStorage signal store. */
@Component({
  selector: 'ht-recently-viewed',
  imports: [ProductGridComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (products().length) {
      <section class="space-y-5">
        <h2 class="section-title">Recently viewed</h2>
        <ht-product-grid [products]="products()" columns="grid-cols-2 md:grid-cols-4 lg:grid-cols-6" />
      </section>
    }
  `,
})
export class RecentlyViewedComponent {
  readonly excludeId = input<number | null>(null);
  private readonly store = inject(RecentlyViewedStore);
  private readonly api = inject(CatalogApi);
  private readonly ids = computed(() => this.store.ids().filter((id) => id !== this.excludeId()).slice(0, 6));
  protected readonly products = toSignal(
    toObservable(this.ids).pipe(
      switchMap((ids) => (ids.length ? this.api.byIds(ids).pipe(catchError(() => of([] as ProductSummary[]))) : of([] as ProductSummary[]))),
    ),
    { initialValue: [] as ProductSummary[] },
  );
}
