import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApi } from '../../core/api/admin.api';
import { Banner } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';
import { PromoBannerComponent } from '../../shared/ui/promo-banner';

/** Lightweight CMS for the home-page promo banners. */
@Component({
  selector: 'ht-admin-banners-page',
  imports: [ReactiveFormsModule, IconComponent, PromoBannerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-6 flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-extrabold">Home banners</h1>
        <p class="text-sm text-ink-500">Active banners appear on the storefront home page, in sort order.</p>
      </div>
      <button type="button" class="btn-dark btn-sm" (click)="startNew()"><ht-icon name="plus" [size]="14" /> New banner</button>
    </div>
    @if (editing()) {
      <div class="mb-6 grid gap-6 xl:grid-cols-2">
        <form class="card grid gap-3 p-6 sm:grid-cols-2" [formGroup]="form" (ngSubmit)="save()">
          <div class="sm:col-span-2"><label class="label" for="bn-title">Title</label><input id="bn-title" class="input" formControlName="title" /></div>
          <div class="sm:col-span-2"><label class="label" for="bn-sub">Subtitle</label><input id="bn-sub" class="input" formControlName="subtitle" /></div>
          <div><label class="label" for="bn-cta">Button label</label><input id="bn-cta" class="input" formControlName="ctaLabel" /></div>
          <div><label class="label" for="bn-link">Button link</label><input id="bn-link" class="input" formControlName="ctaLink" placeholder="/products?onSale=true" /></div>
          <div><label class="label" for="bn-emoji">Emoji</label><input id="bn-emoji" class="input" formControlName="emoji" /></div>
          <div><label class="label" for="bn-accent">Accent</label><input id="bn-accent" type="color" class="input !h-11" formControlName="accent" /></div>
          <div><label class="label" for="bn-sort">Sort order</label><input id="bn-sort" type="number" class="input" formControlName="sortOrder" /></div>
          <label class="flex items-center gap-2 self-end pb-3 text-sm"><input type="checkbox" class="accent-brand-600" formControlName="active" /> Active</label>
          @if (form.touched && form.invalid) {
            <p class="field-error sm:col-span-2">Title, button label and a link starting with / are required.</p>
          }
          <div class="flex gap-2 sm:col-span-2">
            <button type="submit" class="btn-primary">Save banner</button>
            <button type="button" class="btn-ghost" (click)="editing.set(false)">Cancel</button>
          </div>
        </form>
        <div class="space-y-2">
          <p class="label">Live preview</p>
          <ht-promo-banner [banner]="preview()" />
        </div>
      </div>
    }
    <div class="grid gap-4 xl:grid-cols-2">
      @for (b of banners(); track b.id) {
        <div class="space-y-2">
          <ht-promo-banner [banner]="b" />
          <div class="flex items-center gap-3 text-sm">
            <span class="chip" [class.!bg-emerald-100]="b.active" [class.!text-emerald-700]="b.active">{{ b.active ? 'Active' : 'Hidden' }}</span>
            <span class="text-ink-500">Order {{ b.sortOrder }}</span>
            <button type="button" class="link ml-auto text-xs" (click)="edit(b)">Edit</button>
            <button type="button" class="text-xs text-rose-600 hover:underline" (click)="remove(b)">Delete</button>
          </div>
        </div>
      }
    </div>
  `,
})
export class AdminBannersPage implements OnInit {
  private readonly api = inject(AdminApi);
  private readonly toast = inject(ToastService);
  protected readonly banners = signal<Banner[]>([]);
  protected readonly editing = signal(false);
  protected readonly preview = signal<Banner>(this.blank());
  private editId: number | null = null;

  protected readonly form = inject(NonNullableFormBuilder).group({
    title: ['', [Validators.required, Validators.maxLength(120)]],
    subtitle: ['', Validators.maxLength(240)],
    ctaLabel: ['Shop now', [Validators.required, Validators.maxLength(40)]],
    ctaLink: ['/products', [Validators.required, Validators.pattern(/^\/.*/)]],
    accent: ['#ea580c'],
    emoji: ['🛍️'],
    active: [true],
    sortOrder: [0],
  });

  constructor() {
    this.form.valueChanges.subscribe(() => this.preview.set({ id: 0, ...this.form.getRawValue() }));
  }

  ngOnInit() {
    this.reload();
  }

  reload() {
    this.api.banners().subscribe((b) => this.banners.set(b));
  }

  startNew() {
    this.editId = null;
    const { id: _id, ...rest } = this.blank();
    this.form.reset(rest);
    this.editing.set(true);
  }

  edit(b: Banner) {
    this.editId = b.id;
    const { id: _id, ...rest } = b;
    this.form.setValue(rest);
    this.editing.set(true);
  }

  save() {
    if (this.form.invalid) return this.form.markAllAsTouched();
    const req = this.form.getRawValue();
    const call = this.editId ? this.api.updateBanner(this.editId, req) : this.api.createBanner(req);
    call.subscribe({
      next: () => {
        this.toast.success('Banner saved');
        this.editing.set(false);
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  remove(b: Banner) {
    this.api.deleteBanner(b.id).subscribe({
      next: () => {
        this.toast.info('Banner deleted');
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  private blank(): Banner {
    return { id: 0, title: 'New season drop', subtitle: 'Fresh arrivals every week', ctaLabel: 'Shop now', ctaLink: '/products', accent: '#ea580c', emoji: '🛍️', active: true, sortOrder: 0 };
  }
}
