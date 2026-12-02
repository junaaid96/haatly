import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'ht-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex items-center gap-2' },
  template: `
    <svg viewBox="0 0 40 40" class="h-9 w-9" aria-hidden="true">
      <rect width="40" height="40" rx="12" fill="#ea580c" />
      <path d="M11 16h18l-1.6 13.2a2 2 0 0 1-2 1.8H14.6a2 2 0 0 1-2-1.8z" fill="#fff" />
      <path d="M15.5 16v-2.5a4.5 4.5 0 0 1 9 0V16" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" />
      <circle cx="20" cy="23" r="2.6" fill="#ea580c" />
    </svg>
    @if (!compact()) {
      <span class="font-display text-2xl font-extrabold tracking-tight">haatly<span class="text-brand-600">.</span></span>
    }
  `,
})
export class LogoComponent {
  readonly compact = input(false);
}
