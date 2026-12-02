import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { OrderEvent, OrderStatus } from '../../core/models';
import { ORDER_STEPS, statusLabel } from '../../core/util/format';
import { IconComponent } from './icon';

interface Step {
  status: OrderStatus;
  label: string;
  done: boolean;
  current: boolean;
  at: string | null;
  note: string | null;
}

/** Presentational order progress tracker. */
@Component({
  selector: 'ht-order-timeline',
  imports: [DatePipe, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (terminal(); as t) {
      <div class="mb-5 rounded-2xl bg-rose-50 px-4 py-3 text-sm text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
        <b>{{ t.label }}</b> · {{ t.at | date: 'medium' }} — {{ t.note }}
      </div>
    }
    <ol class="grid gap-4 sm:grid-cols-6">
      @for (s of steps(); track s.status) {
        <li class="flex gap-3 sm:flex-col sm:items-center sm:text-center">
          <span
            class="grid h-10 w-10 shrink-0 place-items-center rounded-full border-2 transition"
            [class]="s.done ? 'border-brand-600 bg-brand-600 text-white' : 'border-ink-200 text-ink-300 dark:border-ink-700'"
            [class.animate-pulse]="s.current"
          >
            <ht-icon [name]="s.done ? 'check' : 'package'" [size]="16" />
          </span>
          <span>
            <span class="block text-sm font-semibold" [class.text-ink-400]="!s.done">{{ s.label }}</span>
            @if (s.at) {
              <span class="block text-[11px] text-ink-500">{{ s.at | date: 'MMM d, h:mm a' }}</span>
            }
          </span>
        </li>
      }
    </ol>
  `,
})
export class OrderTimelineComponent {
  readonly status = input.required<OrderStatus>();
  readonly events = input.required<OrderEvent[]>();

  protected readonly terminal = computed(() => {
    const s = this.status();
    if (!['CANCELLED', 'REFUNDED', 'RETURN_REQUESTED'].includes(s)) return null;
    const e = [...this.events()].reverse().find((ev) => ev.status === s);
    return { label: statusLabel(s), at: e?.at ?? null, note: e?.note ?? '' };
  });

  protected readonly steps = computed<Step[]>(() => {
    const events = this.events();
    const reached = new Set(events.map((e) => e.status));
    const currentIdx = ORDER_STEPS.indexOf(this.status());
    return ORDER_STEPS.map((status, i) => {
      const e = events.find((ev) => ev.status === status);
      const done = reached.has(status) || (currentIdx >= 0 && i <= currentIdx);
      return { status, label: statusLabel(status), done, current: i === currentIdx && status !== 'DELIVERED', at: e?.at ?? null, note: e?.note ?? null };
    });
  });
}
