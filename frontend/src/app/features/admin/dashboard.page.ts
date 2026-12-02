import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AdminApi } from '../../core/api/admin.api';
import { AiApi } from '../../core/api/ai.api';
import { AiStatus, Dashboard } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { BarChartComponent, BarDatum } from '../../shared/ui/bar-chart';
import { IconComponent, IconName } from '../../shared/ui/icon';
import { StatusBadgeComponent } from '../../shared/ui/status-badge';

@Component({
  selector: 'ht-dashboard-page',
  imports: [RouterLink, CurrencyPipe, DatePipe, DecimalPipe, IconComponent, BarChartComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './dashboard.page.html',
})
export class DashboardPage {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly data = toSignal(this.api.dashboard().pipe(catchError(() => of(null as Dashboard | null))));
  protected readonly ai = toSignal(inject(AiApi).status().pipe(catchError(() => of(null as AiStatus | null))));

  protected readonly kpis = computed<{ label: string; value: string; icon: IconName; sub?: string; up?: boolean }[]>(() => {
    const k = this.data()?.kpis;
    if (!k) return [];
    const usd = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });
    return [
      { label: 'Revenue (30d)', value: usd(k.revenue30d), icon: 'tag', sub: `${k.revenueChangePct >= 0 ? '+' : ''}${k.revenueChangePct}% vs prior 30d`, up: k.revenueChangePct >= 0 },
      { label: 'Orders (30d)', value: String(k.orders30d), icon: 'package', sub: `${k.pendingOrders} need attention` },
      { label: 'Avg. order value', value: usd(k.avgOrderValue), icon: 'cart' },
      { label: 'Customers', value: String(k.customers), icon: 'users', sub: `${k.products} active products · ${k.lowStock} low stock` },
    ];
  });
  protected readonly sales = computed<BarDatum[]>(() =>
    (this.data()?.sales ?? []).map((s) => ({ label: s.day.slice(5), value: s.revenue, hint: `$${s.revenue} · ${s.orders} orders` })),
  );
  protected readonly categoryMax = computed(() => Math.max(1, ...(this.data()?.revenueByCategory ?? []).map((c) => c.value)));
  protected readonly statusTotal = computed(() => (this.data()?.ordersByStatus ?? []).reduce((s, x) => s + x.value, 0) || 1);

  reindex() {
    this.api.reindex().subscribe({
      next: (r) => this.toast.success(`Re-indexed ${r.indexed} products for semantic search`),
      error: () => this.toast.error('Embedding model unavailable — start Ollama and pull nomic-embed-text'),
    });
  }
}
