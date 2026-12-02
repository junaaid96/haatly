import { inject, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { AccountApi } from '../api/account.api';
import { API_BASE } from '../api/api-base';
import { AppNotification } from '../models';
import { BrowserStorage } from '../util/browser-storage';
import { AuthStore } from './auth.store';
import { ToastService } from './toast.service';

export interface OrderUpdate {
  orderNumber: string;
  status: string;
  message: string;
}

/** Notification feed plus a Server-Sent Events connection for real-time order updates. */
@Injectable({ providedIn: 'root' })
export class NotificationStore {
  private readonly api = inject(AccountApi);
  private readonly auth = inject(AuthStore);
  private readonly toast = inject(ToastService);
  private readonly storage = inject(BrowserStorage);
  private readonly base = inject(API_BASE);
  private source: EventSource | null = null;

  readonly items = signal<AppNotification[]>([]);
  readonly unread = signal(0);
  readonly live = signal(false);
  readonly orderUpdates = new Subject<OrderUpdate>();

  load() {
    if (!this.auth.isLoggedIn()) return;
    this.api.notifications().subscribe((feed) => {
      this.items.set(feed.items);
      this.unread.set(feed.unread);
    });
  }

  markAllRead() {
    this.unread.set(0);
    this.items.update((list) => list.map((n) => ({ ...n, read: true })));
    this.api.readAllNotifications().subscribe();
  }

  connect() {
    if (!this.storage.isBrowser || this.source || !this.auth.token()) return;
    this.source = new EventSource(`${this.base}/stream?access_token=${encodeURIComponent(this.auth.token()!)}`);
    this.source.addEventListener('ready', () => this.live.set(true));
    this.source.addEventListener('notification', (e) => {
      const n = JSON.parse((e as MessageEvent).data) as AppNotification;
      this.items.update((list) => [n, ...list].slice(0, 30));
      this.unread.update((u) => u + 1);
      this.toast.info(n.title, n.link ? { label: 'View', link: n.link } : undefined);
    });
    this.source.addEventListener('order', (e) => this.orderUpdates.next(JSON.parse((e as MessageEvent).data)));
    this.source.onerror = () => this.live.set(false);
  }

  disconnect() {
    this.source?.close();
    this.source = null;
    this.live.set(false);
    this.items.set([]);
    this.unread.set(0);
  }
}
