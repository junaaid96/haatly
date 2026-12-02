import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { CatalogApi, ProductQuery } from '../../core/api/catalog.api';
import { Facets, Page, ProductSummary } from '../../core/models';
import { IconComponent } from '../../shared/ui/icon';
import { ProductGridComponent } from '../../shared/ui/product-grid';
import { EmptyStateComponent } from '../../shared/ui/empty-state';

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Featured' },
  { value: 'popular', label: 'Best selling' },
  { value: 'rating', label: 'Top rated' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: low to high' },
  { value: 'price_desc', label: 'Price: high to low' },
];

/** Maps URL query params to a typed catalog query (pure, unit-testable). */
export function toProductQuery(p: Params): ProductQuery {
  const brands = p['brand'];
  return {
    q: p['q'] || undefined,
    category: p['category'] || undefined,
    brand: brands ? ([] as string[]).concat(brands) : undefined,
    minPrice: p['minPrice'] ? Number(p['minPrice']) : undefined,
    maxPrice: p['maxPrice'] ? Number(p['maxPrice']) : undefined,
    minRating: p['minRating'] ? Number(p['minRating']) : undefined,
    inStock: p['inStock'] === 'true' || p['inStock'] === true,
    onSale: p['onSale'] === 'true' || p['onSale'] === true,
    featured: p['featured'] === 'true' || p['featured'] === true,
    sort: p['sort'] || 'relevance',
    page: p['page'] ? Number(p['page']) : 0,
    size: 12,
  };
}

type LoadState = { loading: true } | { loading: false; page: Page<ProductSummary> | null };

/** Smart page: URL query params are the single source of truth for filters. */
@Component({
  selector: 'ht-product-list-page',
  imports: [RouterLink, IconComponent, ProductGridComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-list.page.html',
})
export class ProductListPage {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogApi);

  protected readonly sortOptions = SORT_OPTIONS;
  protected readonly ratings = [4, 3, 2];
  protected readonly params = toSignal(this.route.queryParams, { initialValue: {} as Params });
  protected readonly facets = toSignal(this.catalog.facets().pipe(catchError(() => of(null as Facets | null))));

  protected readonly query = computed(() => toProductQuery(this.params()));

  private readonly state = toSignal(
    this.route.queryParams.pipe(
      map(toProductQuery),
      switchMap((q) =>
        this.catalog.products(q).pipe(
          map((page): LoadState => ({ loading: false, page })),
          catchError(() => of<LoadState>({ loading: false, page: null })),
          startWith<LoadState>({ loading: true }),
        ),
      ),
    ),
    { initialValue: { loading: true } as LoadState },
  );

  protected readonly loading = computed(() => this.state().loading);
  protected readonly page = computed(() => {
    const s = this.state();
    return s.loading ? null : s.page;
  });
  protected readonly failed = computed(() => !this.loading() && this.page() === null);
  protected readonly products = computed(() => this.page()?.content ?? []);
  protected readonly selectedBrands = computed(() => new Set(this.query().brand ?? []));
  protected readonly activeCategory = computed(() => this.facets()?.categories.find((c) => c.slug === this.query().category) ?? null);
  protected readonly heading = computed(() => {
    const q = this.query();
    if (q.q) return `Results for “${q.q}”`;
    if (this.activeCategory()) return this.activeCategory()!.name;
    if (q.onSale) return 'Deals';
    if (q.featured) return 'Featured';
    return 'All products';
  });
  protected readonly pages = computed(() => Array.from({ length: this.page()?.totalPages ?? 0 }, (_, i) => i));
  protected readonly hasFilters = computed(() => {
    const q = this.query();
    return !!(q.q || q.category || q.brand?.length || q.minPrice || q.maxPrice || q.minRating || q.inStock || q.onSale || q.featured);
  });

  update(patch: Params) {
    this.router.navigate([], { queryParams: { ...patch, page: patch['page'] ?? null }, queryParamsHandling: 'merge' });
  }

  toggleBrand(slug: string) {
    const next = new Set(this.selectedBrands());
    if (next.has(slug)) next.delete(slug);
    else next.add(slug);
    this.update({ brand: next.size ? [...next] : null });
  }

  toggleFlag(flag: 'inStock' | 'onSale' | 'featured') {
    this.update({ [flag]: this.query()[flag] ? null : true });
  }

  setPrice(kind: 'minPrice' | 'maxPrice', value: string) {
    this.update({ [kind]: value ? Number(value) : null });
  }

  clear() {
    this.router.navigate([]);
  }
}
