import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Banner } from '../../core/models';
import { IconComponent } from './icon';

/** CMS-managed promo banner (presentational). */
@Component({
  selector: 'ht-promo-banner',
  imports: [RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="relative flex h-full items-center gap-6 overflow-hidden rounded-[2rem] p-7 text-white" [style.background]="background()">
      <div class="relative z-10 flex-1 space-y-3">
        <h3 class="font-display text-2xl leading-tight font-extrabold sm:text-3xl">{{ banner().title }}</h3>
        <p class="max-w-md text-sm text-white/85">{{ banner().subtitle }}</p>
        <a [routerLink]="path()" [queryParams]="query()" class="btn !bg-white !text-ink-900 hover:!bg-ink-100">{{ banner().ctaLabel }} <ht-icon name="arrow-right" [size]="16" /></a>
      </div>
      <span class="text-7xl drop-shadow-xl sm:text-8xl" aria-hidden="true">{{ banner().emoji }}</span>
    </div>
  `,
})
export class PromoBannerComponent {
  readonly banner = input.required<Banner>();
  protected readonly background = computed(() => `linear-gradient(135deg, ${this.banner().accent}, #1f1d19)`);
  private readonly url = computed(() => new URL(this.banner().ctaLink || '/', 'http://x'));
  protected readonly path = computed(() => this.url().pathname);
  protected readonly query = computed(() => Object.fromEntries(this.url().searchParams.entries()));
}
