import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface BarDatum {
  label: string;
  value: number;
  hint?: string;
}

/** Minimal responsive SVG column chart. */
@Component({
  selector: 'ht-bar-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg viewBox="0 0 600 200" class="h-52 w-full" role="img" [attr.aria-label]="ariaLabel()" preserveAspectRatio="none">
      @for (b of bars(); track $index) {
        <rect [attr.x]="b.x" [attr.y]="b.y" [attr.width]="b.w" [attr.height]="b.h" rx="3" class="fill-brand-500/85 hover:fill-brand-600">
          <title>{{ b.title }}</title>
        </rect>
      }
    </svg>
    <div class="mt-1 flex justify-between text-[11px] text-ink-400">
      <span>{{ data()[0]?.label }}</span><span>{{ data().at(-1)?.label }}</span>
    </div>
  `,
})
export class BarChartComponent {
  readonly data = input.required<BarDatum[]>();
  readonly ariaLabel = input('Chart');
  protected readonly bars = computed(() => {
    const d = this.data();
    const max = Math.max(1, ...d.map((x) => x.value));
    const slot = 600 / Math.max(1, d.length);
    return d.map((x, i) => {
      const h = Math.max(2, (x.value / max) * 190);
      return { x: i * slot + slot * 0.15, w: slot * 0.7, y: 200 - h, h, title: `${x.label}: ${x.hint ?? x.value}` };
    });
  });
}
