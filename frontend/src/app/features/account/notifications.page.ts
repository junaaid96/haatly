import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationStore } from '../../core/state/notification.store';
import { EmptyStateComponent } from '../../shared/ui/empty-state';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-notifications-page',
  imports: [RouterLink, DatePipe, IconComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex items-center justify-between">
      <h1 class="text-3xl font-extrabold">Notifications</h1>
      <span class="chip"><ht-icon name="live" [size]="13" /> {{ store.live() ? 'Live' : 'Offline' }}</span>
    </div>
    <div class="card divide-y divide-ink-100 dark:divide-ink-800">
      @for (n of store.items(); track n.id) {
        <a [routerLink]="n.link ?? null" class="flex gap-4 p-4 hover:bg-ink-50 dark:hover:bg-ink-800/40">
          <span class="mt-1 h-2.5 w-2.5 shrink-0 rounded-full" [class]="n.read ? 'bg-ink-200 dark:bg-ink-700' : 'bg-brand-600'"></span>
          <span class="min-w-0 flex-1">
            <span class="block font-semibold">{{ n.title }}</span>
            <span class="block text-sm text-ink-500">{{ n.message }}</span>
          </span>
          <span class="text-xs whitespace-nowrap text-ink-400">{{ n.createdAt | date: 'MMM d, h:mm a' }}</span>
        </a>
      } @empty {
        <ht-empty-state icon="bell" title="No notifications" message="Order updates and alerts will appear here." />
      }
    </div>
  `,
})
export class NotificationsPage implements OnInit {
  protected readonly store = inject(NotificationStore);

  ngOnInit() {
    this.store.load();
    setTimeout(() => this.store.markAllRead(), 1500);
  }
}
