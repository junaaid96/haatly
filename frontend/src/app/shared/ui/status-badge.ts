import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { statusLabel } from '../../core/util/format';

const STYLES: Record<string, string> = {
  PENDING: 'bg-ink-100 text-ink-700 dark:bg-ink-800 dark:text-ink-200',
  PAID: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  PROCESSING: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300',
  SHIPPED: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
  OUT_FOR_DELIVERY: 'bg-orange-100 text-orange-800 dark:bg-orange-500/15 dark:text-orange-300',
  DELIVERED: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  CANCELLED: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
  RETURN_REQUESTED: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-500/15 dark:text-fuchsia-300',
  REFUNDED: 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300',
};

@Component({
  selector: 'ht-status-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap" [class]="style()">{{ label() }}</span>`,
})
export class StatusBadgeComponent {
  readonly status = input.required<string>();
  protected readonly style = computed(() => STYLES[this.status()] ?? STYLES['PENDING']);
  protected readonly label = computed(() => statusLabel(this.status()));
}
