import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AdminApi } from '../../core/api/admin.api';
import { CatalogApi } from '../../core/api/catalog.api';
import { Brand, Category } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';

@Component({
  selector: 'ht-taxonomy-page',
  imports: [ReactiveFormsModule, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="mb-6 text-3xl font-extrabold">Categories & brands</h1>
    <div class="grid gap-6 xl:grid-cols-2">
      <section class="card space-y-4 p-6">
        <h2 class="font-display text-lg font-bold">Categories</h2>
        <form class="grid gap-2 sm:grid-cols-[70px_1fr_110px_auto]" [formGroup]="categoryForm" (ngSubmit)="addCategory()">
          <input class="input" formControlName="icon" placeholder="🛍️" aria-label="Icon (emoji)" />
          <input class="input" formControlName="name" placeholder="New category name" aria-label="Category name" />
          <input class="input" type="color" formControlName="accent" aria-label="Accent colour" />
          <button type="submit" class="btn-dark"><ht-icon name="plus" [size]="14" /> Add</button>
        </form>
        <ul class="divide-y divide-ink-100 dark:divide-ink-800">
          @for (c of categories(); track c.id) {
            <li class="flex items-center gap-3 py-2.5 text-sm">
              <span class="text-xl">{{ c.icon }}</span>
              <span class="h-3 w-3 rounded-full" [style.background]="c.accent"></span>
              <span class="flex-1 font-medium">{{ c.name }}</span>
              <span class="text-ink-400">{{ c.productCount }} products</span>
              <button type="button" class="text-xs text-rose-600 hover:underline" (click)="deleteCategory(c)">Delete</button>
            </li>
          }
        </ul>
      </section>
      <section class="card space-y-4 p-6">
        <h2 class="font-display text-lg font-bold">Brands</h2>
        <form class="flex gap-2" [formGroup]="brandForm" (ngSubmit)="addBrand()">
          <input class="input" formControlName="name" placeholder="New brand name" aria-label="Brand name" />
          <button type="submit" class="btn-dark"><ht-icon name="plus" [size]="14" /> Add</button>
        </form>
        <ul class="divide-y divide-ink-100 dark:divide-ink-800">
          @for (b of brands(); track b.id) {
            <li class="flex items-center gap-3 py-2.5 text-sm">
              <span class="flex-1 font-medium">{{ b.name }}</span>
              <button type="button" class="text-xs text-rose-600 hover:underline" (click)="deleteBrand(b)">Delete</button>
            </li>
          }
        </ul>
      </section>
    </div>
  `,
})
export class TaxonomyPage implements OnInit {
  private readonly admin = inject(AdminApi);
  private readonly catalog = inject(CatalogApi);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly categories = signal<Category[]>([]);
  protected readonly brands = signal<Brand[]>([]);
  protected readonly categoryForm = this.fb.group({ name: ['', Validators.required], icon: ['🛍️'], accent: ['#ea580c'] });
  protected readonly brandForm = this.fb.group({ name: ['', Validators.required] });

  ngOnInit() {
    this.reload();
  }

  reload() {
    this.catalog.categories().subscribe((c) => this.categories.set(c));
    this.catalog.brands().subscribe((b) => this.brands.set(b));
  }

  addCategory() {
    if (this.categoryForm.invalid) return;
    this.admin.createCategory({ ...this.categoryForm.getRawValue(), description: '' }).subscribe({
      next: () => {
        this.toast.success('Category added');
        this.categoryForm.reset();
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  addBrand() {
    if (this.brandForm.invalid) return;
    this.admin.createBrand({ ...this.brandForm.getRawValue(), description: '' }).subscribe({
      next: () => {
        this.toast.success('Brand added');
        this.brandForm.reset();
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  deleteCategory(c: Category) {
    this.admin.deleteCategory(c.id).subscribe({
      next: () => {
        this.toast.info(`${c.name} deleted`);
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  deleteBrand(b: Brand) {
    this.admin.deleteBrand(b.id).subscribe({
      next: () => {
        this.toast.info(`${b.name} deleted`);
        this.reload();
      },
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }
}
