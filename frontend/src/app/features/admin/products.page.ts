import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, combineLatest, debounceTime, of, switchMap } from 'rxjs';
import { AdminApi } from '../../core/api/admin.api';
import { Page, ProductSummary } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-admin-products-page',
  imports: [RouterLink, CurrencyPipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 class="text-3xl font-extrabold">Products</h1>
      <div class="flex gap-2">
        <input class="input !w-64" placeholder="Search products…" [value]="q()" (input)="setQuery($any($event.target).value)" aria-label="Search products" />
        <a routerLink="/admin/products/new" class="btn-primary"><ht-icon name="plus" [size]="16" /> New product</a>
      </div>
    </div>
    <div class="card overflow-x-auto">
      <table class="table">
        <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Rating</th><th>Sold</th><th></th></tr></thead>
        <tbody>
          @for (p of result()?.content ?? []; track p.id) {
            <tr>
              <td>
                <a [routerLink]="['/admin/products', p.id]" class="flex items-center gap-3 font-semibold hover:text-brand-600">
                  <img [src]="p.imageUrl" alt="" class="h-10 w-10 rounded-lg object-cover" /> {{ p.name }}
                  @if (p.featured) {
                    <span class="chip !py-0 !text-[10px]">Featured</span>
                  }
                </a>
              </td>
              <td>{{ p.categoryName }}</td>
              <td>{{ p.price | currency: 'USD' }}</td>
              <td><span class="chip" [class.!bg-rose-100]="p.stock === 0" [class.!text-rose-700]="p.stock === 0" [class.!bg-amber-100]="p.stock > 0 && p.stock <= 5">{{ p.stock }}</span></td>
              <td>{{ p.ratingAvg }} ({{ p.ratingCount }})</td>
              <td>{{ p.soldCount }}</td>
              <td class="text-right whitespace-nowrap">
                <a [routerLink]="['/admin/products', p.id]" class="link text-xs">Edit</a>
                <button type="button" class="ml-3 text-xs text-rose-600 hover:underline" (click)="archive(p)">Archive</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (result(); as r) {
      <div class="mt-4 flex items-center justify-between text-sm">
        <span class="text-ink-500">{{ r.totalElements }} products</span>
        <div class="flex gap-2">
          <button type="button" class="btn-ghost btn-sm" [disabled]="r.page === 0" (click)="page.set(r.page - 1)">Previous</button>
          <button type="button" class="btn-ghost btn-sm" [disabled]="!hasNext()" (click)="page.set(r.page + 1)">Next</button>
        </div>
      </div>
    }
  `,
})
export class AdminProductsPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly q = signal('');
  protected readonly page = signal(0);
  private readonly reload = signal(0);
  protected readonly result = toSignal(
    combineLatest([toObservable(this.q).pipe(debounceTime(200)), toObservable(this.page), toObservable(this.reload)]).pipe(
      switchMap(([q, page]) => this.api.products(q, page).pipe(catchError(() => of(null as Page<ProductSummary> | null)))),
    ),
  );
  protected readonly hasNext = computed(() => {
    const r = this.result();
    return !!r && r.page + 1 < r.totalPages;
  });

  setQuery(q: string) {
    this.q.set(q);
    this.page.set(0);
  }

  archive(p: ProductSummary) {
    this.api.archiveProduct(p.id).subscribe({
      next: () => {
        this.toast.success(`${p.name} archived (hidden from the store)`);
        this.reload.update((n) => n + 1);
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
