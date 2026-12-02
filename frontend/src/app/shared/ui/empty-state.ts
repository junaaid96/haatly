import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { IconComponent, IconName } from './icon';

@Component({
  selector: 'ht-empty-state',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span class="grid h-14 w-14 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-500/10">
        <ht-icon [name]="icon()" [size]="26" />
      </span>
      <h3 class="text-lg font-bold">{{ title() }}</h3>
      <p class="max-w-sm text-sm text-ink-500 dark:text-ink-400">{{ message() }}</p>
      <ng-content />
    </div>
  `,
})
export class EmptyStateComponent {
  readonly icon = input<IconName>('bag');
  readonly title = input.required<string>();
  readonly message = input('');
}
