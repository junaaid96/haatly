import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/state/toast.service';
import { IconComponent } from './icon';

@Component({
  selector: 'ht-toast-host',
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="pointer-events-none fixed inset-x-0 bottom-4 z-[70] flex flex-col items-center gap-2 px-4" aria-live="polite">
      @for (t of toasts.toasts(); track t.id) {
        <div
          class="pointer-events-auto flex w-full max-w-md items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-2xl"
          [class]="t.kind === 'error' ? 'bg-rose-600 text-white' : 'bg-ink-900 text-white dark:bg-white dark:text-ink-900'"
        >
          <ht-icon [name]="t.kind === 'error' ? 'alert' : t.kind === 'success' ? 'check' : 'bell'" [size]="18" />
          <span class="flex-1">{{ t.message }}</span>
          @if (t.action) {
            <a [routerLink]="t.action.link" class="font-bold text-brand-300 dark:text-brand-600" (click)="toasts.dismiss(t.id)">{{
              t.action.label
            }}</a>
          }
          <button type="button" aria-label="Dismiss" (click)="toasts.dismiss(t.id)"><ht-icon name="x" [size]="16" /></button>
        </div>
      }
    </div>
  `,
})
export class ToastHostComponent {
  protected readonly toasts = inject(ToastService);
}
