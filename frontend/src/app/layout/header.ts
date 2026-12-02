import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AssistantStore } from '../core/state/assistant.store';
import { AuthStore } from '../core/state/auth.store';
import { CartStore } from '../core/state/cart.store';
import { CommandPaletteStore } from '../core/state/command-palette.store';
import { CompareStore } from '../core/state/compare.store';
import { NotificationStore } from '../core/state/notification.store';
import { SessionService } from '../core/state/session.service';
import { ThemeStore } from '../core/state/theme.store';
import { WishlistStore } from '../core/state/wishlist.store';
import { IconComponent } from '../shared/ui/icon';
import { LogoComponent } from '../shared/ui/logo';

@Component({
  selector: 'ht-header',
  imports: [RouterLink, RouterLinkActive, FormsModule, DatePipe, IconComponent, LogoComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './header.html',
})
export class HeaderComponent {
  protected readonly auth = inject(AuthStore);
  protected readonly cart = inject(CartStore);
  protected readonly compare = inject(CompareStore);
  protected readonly wishlist = inject(WishlistStore);
  protected readonly notifications = inject(NotificationStore);
  protected readonly theme = inject(ThemeStore);
  protected readonly assistant = inject(AssistantStore);
  protected readonly palette = inject(CommandPaletteStore);
  private readonly session = inject(SessionService);
  private readonly router = inject(Router);

  protected readonly query = signal('');
  protected readonly menu = signal<'none' | 'account' | 'bell' | 'mobile'>('none');
  protected readonly wishCount = computed(() => this.wishlist.ids().size);
  protected readonly shortcut = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform) ? '⌘K' : 'Ctrl K';

  protected readonly nav = [
    { label: 'Shop all', link: '/products' },
    { label: 'Deals', link: '/products', query: { onSale: true } },
    { label: 'AI Bundle Builder', link: '/bundle' },
    { label: 'Compare', link: '/compare' },
  ];

  search() {
    const q = this.query().trim();
    if (!q) return;
    this.router.navigate(['/search'], { queryParams: { q } });
  }

  toggleMenu(menu: 'account' | 'bell' | 'mobile') {
    const next = this.menu() === menu ? 'none' : menu;
    this.menu.set(next);
    if (next === 'bell' && this.notifications.unread() > 0) this.notifications.markAllRead();
  }

  closeMenus() {
    this.menu.set('none');
  }

  logout() {
    this.closeMenus();
    this.session.logout();
  }
}
