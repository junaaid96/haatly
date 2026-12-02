import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, combineLatest, of, switchMap } from 'rxjs';
import { AccountApi } from '../../core/api/account.api';
import { CatalogApi } from '../../core/api/catalog.api';
import { Page, Review, ReviewInsights, ReviewStats } from '../../core/models';
import { AuthStore } from '../../core/state/auth.store';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';
import { RatingStarsComponent } from '../../shared/ui/rating-stars';

/** Reviews, rating histogram and AI-generated pros/cons for one product. */
@Component({
  selector: 'ht-reviews-section',
  imports: [DatePipe, ReactiveFormsModule, RouterLink, IconComponent, RatingStarsComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './reviews-section.html',
})
export class ReviewsSectionComponent {
  readonly productId = input.required<number>();
  readonly slug = input.required<string>();

  private readonly catalog = inject(CatalogApi);
  private readonly account = inject(AccountApi);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthStore);

  protected readonly page = signal(0);
  private readonly refresh = signal(0);
  protected readonly writing = signal(false);
  protected readonly submitting = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    rating: [5, [Validators.required, Validators.min(1), Validators.max(5)]],
    title: ['', [Validators.maxLength(120)]],
    body: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(2000)]],
  });

  protected readonly insights = toSignal(
    toObservable(this.slug).pipe(switchMap((s) => this.catalog.reviewInsights(s).pipe(catchError(() => of(null as ReviewInsights | null))))),
  );
  protected readonly stats = toSignal(
    combineLatest([toObservable(this.productId), toObservable(this.refresh)]).pipe(
      switchMap(([id]) => this.catalog.reviewStats(id).pipe(catchError(() => of(null as ReviewStats | null)))),
    ),
  );
  protected readonly reviews = toSignal(
    combineLatest([toObservable(this.productId), toObservable(this.page), toObservable(this.refresh)]).pipe(
      switchMap(([id, page]) => this.catalog.reviews(id, page).pipe(catchError(() => of(null as Page<Review> | null)))),
    ),
  );

  protected readonly bars = computed(() => {
    const s = this.stats();
    if (!s) return [];
    return [5, 4, 3, 2, 1].map((star) => {
      const count = s.histogram[String(star)] ?? 0;
      return { star, count, pct: s.count ? Math.round((count / s.count) * 100) : 0 };
    });
  });
  protected readonly hasMore = computed(() => {
    const r = this.reviews();
    return !!r && r.page + 1 < r.totalPages;
  });
  protected readonly stars = [1, 2, 3, 4, 5];

  setRating(r: number) {
    this.form.controls.rating.setValue(r);
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { rating, title, body } = this.form.getRawValue();
    this.submitting.set(true);
    this.account.review(this.productId(), rating, title, body).subscribe({
      next: () => {
        this.toast.success('Thanks for your review!');
        this.form.reset({ rating: 5, title: '', body: '' });
        this.writing.set(false);
        this.submitting.set(false);
        this.page.set(0);
        this.refresh.update((n) => n + 1);
      },
      error: (e) => {
        this.toast.error(problemMessage(e));
        this.submitting.set(false);
      },
    });
  }
}
