import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, combineLatest, debounceTime, of, switchMap } from 'rxjs';
import { AdminApi } from '../../core/api/admin.api';
import { InventoryRow, Page } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';

@Component({
  selector: 'ht-inventory-page',
  imports: [RouterLink, CurrencyPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 class="text-3xl font-extrabold">Inventory</h1>
        <p class="text-sm text-ink-500">Restocking a sold-out variant automatically notifies customers with back-in-stock alerts.</p>
      </div>
      <div class="flex items-center gap-3">
        <label class="flex items-center gap-2 text-sm"><input type="checkbox" class="accent-brand-600" [checked]="lowOnly()" (change)="lowOnly.set(!lowOnly()); page.set(0)" /> Low stock only</label>
        <input class="input !w-56" placeholder="Search product or SKU" [value]="q()" (input)="q.set($any($event.target).value); page.set(0)" aria-label="Search inventory" />
      </div>
    </div>
    <div class="card overflow-x-auto">
      <table class="table">
        <thead><tr><th>Product</th><th>SKU</th><th>Variant</th><th>Price</th><th>Stock</th><th class="w-64">Adjust</th></tr></thead>
        <tbody>
          @for (r of rows(); track r.variantId) {
            <tr>
              <td><a [routerLink]="['/admin/products', r.productId]" class="flex items-center gap-2 font-semibold hover:text-brand-600"><img [src]="r.imageUrl" alt="" class="h-9 w-9 rounded-lg object-cover" />{{ r.productName }}</a></td>
              <td class="font-mono text-xs">{{ r.sku }}</td>
              <td>{{ r.variantName }}</td>
              <td>{{ r.price | currency: 'USD' }}</td>
              <td><span class="chip" [class.!bg-rose-100]="r.stock === 0" [class.!text-rose-700]="r.stock === 0" [class.!bg-amber-100]="r.stock > 0 && r.stock <= 5">{{ r.stock }}</span></td>
              <td>
                <div class="flex items-center gap-1.5">
                  <button type="button" class="btn-ghost btn-sm" (click)="adjust(r, -1)" [disabled]="r.stock === 0" [attr.aria-label]="'Decrease stock of ' + r.sku">−1</button>
                  <button type="button" class="btn-ghost btn-sm" (click)="adjust(r, 10)" [attr.aria-label]="'Add 10 to ' + r.sku">+10</button>
                  <button type="button" class="btn-dark btn-sm" (click)="adjust(r, 50)" [attr.aria-label]="'Add 50 to ' + r.sku">+50</button>
                </div>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6" class="py-8 text-center text-ink-500">No variants match.</td></tr>
          }
        </tbody>
      </table>
    </div>
    @if (result(); as r) {
      <div class="mt-4 flex items-center justify-between text-sm">
        <span class="text-ink-500">{{ r.totalElements }} variants</span>
        <div class="flex gap-2">
          <button type="button" class="btn-ghost btn-sm" [disabled]="r.page === 0" (click)="page.set(r.page - 1)">Previous</button>
          <button type="button" class="btn-ghost btn-sm" [disabled]="r.page + 1 >= r.totalPages" (click)="page.set(r.page + 1)">Next</button>
        </div>
      </div>
    }
  `,
})
export class InventoryPage implements OnInit {
  readonly low = input<string>();
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly q = signal('');
  protected readonly lowOnly = signal(false);
  protected readonly page = signal(0);
  private readonly overrides = signal<ReadonlyMap<number, number>>(new Map());
  protected readonly result = toSignal(
    combineLatest([toObservable(this.q).pipe(debounceTime(200)), toObservable(this.lowOnly), toObservable(this.page)]).pipe(
      switchMap(([q, low, page]) => this.api.inventory(q, low, page).pipe(catchError(() => of(null as Page<InventoryRow> | null)))),
    ),
  );
  protected readonly rows = computed(() =>
    (this.result()?.content ?? []).map((r) => ({ ...r, stock: this.overrides().get(r.variantId) ?? r.stock })),
  );

  ngOnInit() {
    if (this.low() === 'true') this.lowOnly.set(true);
  }

  adjust(row: InventoryRow, delta: number) {
    const stock = Math.max(0, row.stock + delta);
    this.api.setStock(row.variantId, stock).subscribe({
      next: (r) => {
        this.overrides.update((m) => new Map(m).set(r.variantId, r.stock));
        this.toast.success(`${row.sku} stock set to ${r.stock}`);
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
