import { CurrencyPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PricePoint } from '../../core/models';

const W = 560;
const H = 160;
const PAD = 12;

/** Step-line price history chart in pure SVG. */
@Component({
  selector: 'ht-price-chart',
  imports: [CurrencyPipe, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" class="h-40 w-full" role="img" aria-label="Price history">
      <defs>
        <linearGradient id="pc-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#f97316" stop-opacity="0.35" />
          <stop offset="1" stop-color="#f97316" stop-opacity="0" />
        </linearGradient>
      </defs>
      <path [attr.d]="chart().area" fill="url(#pc-fill)" />
      <path [attr.d]="chart().line" fill="none" stroke="#ea580c" stroke-width="2.5" stroke-linejoin="round" />
      @for (p of chart().dots; track $index) {
        <circle [attr.cx]="p.x" [attr.cy]="p.y" r="3.5" fill="#ea580c" />
      }
    </svg>
    <div class="mt-1 flex justify-between text-xs text-ink-400">
      <span>{{ first()?.at | date: 'MMM d' }}</span>
      <span>Today · {{ last()?.price | currency: 'USD' }}</span>
    </div>
  `,
})
export class PriceChartComponent {
  readonly points = input.required<PricePoint[]>();
  protected readonly width = W;
  protected readonly height = H;
  protected readonly first = computed(() => this.points()[0]);
  protected readonly last = computed(() => this.points().at(-1));

  protected readonly chart = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return { line: '', area: '', dots: [] as { x: number; y: number }[] };
    const times = pts.map((p) => new Date(p.at).getTime());
    const prices = pts.map((p) => p.price);
    const t0 = Math.min(...times);
    const t1 = Math.max(...times, Date.now(), t0 + 1);
    const lo = Math.min(...prices) * 0.92;
    const hi = Math.max(...prices) * 1.04;
    const x = (t: number) => PAD + ((t - t0) / (t1 - t0)) * (W - PAD * 2);
    const y = (v: number) => H - PAD - ((v - lo) / (hi - lo || 1)) * (H - PAD * 2);
    const dots = pts.map((p, i) => ({ x: x(times[i]), y: y(p.price) }));
    let line = `M ${dots[0].x} ${dots[0].y}`;
    for (let i = 1; i < dots.length; i++) line += ` H ${dots[i].x} V ${dots[i].y}`;
    line += ` H ${W - PAD}`;
    const area = `${line} V ${H} H ${dots[0].x} Z`;
    return { line, area, dots };
  });
}
