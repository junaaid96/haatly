import { ChangeDetectionStrategy, Component, computed, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { CatalogApi } from '../core/api/catalog.api';
import { ProductSummary } from '../core/models';
import { AssistantStore } from '../core/state/assistant.store';
import { AuthStore } from '../core/state/auth.store';
import { CommandPaletteStore } from '../core/state/command-palette.store';
import { ThemeStore } from '../core/state/theme.store';
import { IconComponent, IconName } from '../shared/ui/icon';

interface PaletteAction {
  id: string;
  label: string;
  hint: string;
  icon: IconName;
  run: () => void;
}

/** Global ⌘K / Ctrl+K palette: jump anywhere, search products, ask the AI. */
@Component({
  selector: 'ht-command-palette',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './command-palette.html',
})
export class CommandPaletteComponent {
  protected readonly store = inject(CommandPaletteStore);
  private readonly router = inject(Router);
  private readonly catalog = inject(CatalogApi);
  private readonly theme = inject(ThemeStore);
  private readonly assistant = inject(AssistantStore);
  private readonly auth = inject(AuthStore);
  private readonly input = viewChild<ElementRef<HTMLInputElement>>('field');

  protected readonly query = signal('');
  protected readonly active = signal(0);

  private readonly products = toSignal(
    toObservable(this.query).pipe(
      map((q) => q.trim()),
      debounceTime(180),
      distinctUntilChanged(),
      switchMap((q) =>
        q.length < 2
          ? of([] as ProductSummary[])
          : this.catalog.products({ q, size: 5 }).pipe(
              map((p) => p.content),
              catchError(() => of([] as ProductSummary[])),
            ),
      ),
    ),
    { initialValue: [] as ProductSummary[] },
  );

  private readonly actions = computed<PaletteAction[]>(() => {
    const go = (url: string) => () => this.router.navigateByUrl(url);
    const list: PaletteAction[] = [
      { id: 'home', label: 'Go to home', hint: 'Page', icon: 'home', run: go('/') },
      { id: 'shop', label: 'Shop all products', hint: 'Page', icon: 'bag', run: go('/products') },
      { id: 'deals', label: 'Today’s deals', hint: 'Page', icon: 'tag', run: go('/products?onSale=true') },
      { id: 'bundle', label: 'AI bundle builder', hint: 'AI', icon: 'wand', run: go('/bundle') },
      { id: 'compare', label: 'Compare products', hint: 'Page', icon: 'compare', run: go('/compare') },
      { id: 'cart', label: 'View cart', hint: 'Page', icon: 'cart', run: go('/cart') },
      { id: 'orders', label: 'My orders', hint: 'Account', icon: 'package', run: go('/account/orders') },
      { id: 'alerts', label: 'Price & stock alerts', hint: 'Account', icon: 'price-drop', run: go('/account/alerts') },
      { id: 'theme', label: 'Toggle dark mode', hint: 'Action', icon: 'moon', run: () => this.theme.toggle() },
    ];
    if (this.auth.isAdmin()) list.push({ id: 'admin', label: 'Admin dashboard', hint: 'Admin', icon: 'dashboard', run: go('/admin') });
    const q = this.query().trim().toLowerCase();
    const filtered = q ? list.filter((a) => a.label.toLowerCase().includes(q)) : list;
    if (q) {
      filtered.push(
        { id: 'ask', label: `Ask the AI assistant: “${this.query().trim()}”`, hint: 'AI', icon: 'sparkles', run: () => this.assistant.ask(this.query()) },
        { id: 'smart', label: `Smart search for “${this.query().trim()}”`, hint: 'Search', icon: 'search', run: go(`/search?q=${encodeURIComponent(this.query().trim())}`) },
      );
    }
    return filtered;
  });

  protected readonly items = computed<PaletteAction[]>(() => [
    ...this.products().map((p) => ({
      id: `p${p.id}`,
      label: p.name,
      hint: `$${p.price}`,
      icon: 'bag' as IconName,
      run: () => this.router.navigate(['/products', p.slug]),
    })),
    ...this.actions(),
  ]);

  constructor() {
    effect(() => {
      if (this.store.open()) {
        this.query.set('');
        this.active.set(0);
        queueMicrotask(() => this.input()?.nativeElement.focus());
      }
    });
  }

  onQuery(value: string) {
    this.query.set(value);
    this.active.set(0);
  }

  onKey(event: KeyboardEvent) {
    const count = this.items().length;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.active.update((i) => (i + 1) % Math.max(count, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.active.update((i) => (i - 1 + count) % Math.max(count, 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const item = this.items()[this.active()];
      if (item) this.run(item);
    } else if (event.key === 'Escape') {
      this.store.toggle(false);
    }
  }

  run(item: PaletteAction) {
    this.store.toggle(false);
    item.run();
  }
}
