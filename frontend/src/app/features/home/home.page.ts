import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { catchError, forkJoin, map, of } from 'rxjs';
import { CatalogApi } from '../../core/api/catalog.api';
import { Banner, Category, ProductSummary } from '../../core/models';
import { AssistantStore } from '../../core/state/assistant.store';
import { IconComponent, IconName } from '../../shared/ui/icon';
import { PromoBannerComponent } from '../../shared/ui/promo-banner';
import { ProductGridComponent } from '../../shared/ui/product-grid';
import { RecentlyViewedComponent } from '../../shared/ui/recently-viewed';

interface HomeData {
  banners: Banner[];
  categories: Category[];
  featured: ProductSummary[];
  deals: ProductSummary[];
  popular: ProductSummary[];
  failed: boolean;
}

const EMPTY: HomeData = { banners: [], categories: [], featured: [], deals: [], popular: [], failed: false };

@Component({
  selector: 'ht-home-page',
  imports: [RouterLink, IconComponent, ProductGridComponent, PromoBannerComponent, RecentlyViewedComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.page.html',
})
export class HomePage {
  private readonly catalog = inject(CatalogApi);
  private readonly router = inject(Router);
  private readonly assistant = inject(AssistantStore);

  protected readonly need = signal('');
  protected readonly data = toSignal(
    forkJoin({
      banners: this.catalog.banners().pipe(catchError(() => of([] as Banner[]))),
      categories: this.catalog.categories(),
      featured: this.catalog.products({ featured: true, size: 8, sort: 'popular' }).pipe(map((p) => p.content)),
      deals: this.catalog.products({ onSale: true, size: 4, sort: 'price_asc' }).pipe(map((p) => p.content)),
      popular: this.catalog.products({ sort: 'rating', size: 4 }).pipe(map((p) => p.content)),
    }).pipe(
      map((d) => ({ ...d, failed: false })),
      catchError(() => of({ ...EMPTY, failed: true })),
    ),
  );

  protected readonly prompts = ['Home office under $500', 'Coffee lover gift under $120', 'Weekend camping kit', 'Gaming setup under $300'];

  protected readonly highlights: { icon: IconName; title: string; text: string; link: string }[] = [
    { icon: 'wand', title: 'AI cart builder', text: 'Describe a need and a budget — get a ready-to-buy cart.', link: '/bundle' },
    { icon: 'price-drop', title: 'Price-drop alerts', text: '90-day price history and an alert when it hits your target.', link: '/products' },
    { icon: 'live', title: 'Live order tracking', text: 'Status updates stream to you in real time (SSE).', link: '/account/orders' },
    { icon: 'gift', title: 'Haatly points', text: 'Earn 1 point per $1 and redeem at checkout. Tiers unlock perks.', link: '/account' },
  ];

  buildCart(prompt = this.need()) {
    const need = prompt.trim();
    if (!need) return;
    this.router.navigate(['/bundle'], { queryParams: { need } });
  }

  askAssistant() {
    this.assistant.ask(this.need() || 'What are your best deals right now?');
  }

  categoryStyle(c: Category) {
    return { background: `linear-gradient(140deg, ${c.accent}22, ${c.accent}08)` };
  }
}
