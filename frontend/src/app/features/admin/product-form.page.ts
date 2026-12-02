import { ChangeDetectionStrategy, Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormArray, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { AdminApi } from '../../core/api/admin.api';
import { CatalogApi } from '../../core/api/catalog.api';
import { Facets, ProductDetail, ProductUpsert, Variant } from '../../core/models';
import { ToastService } from '../../core/state/toast.service';
import { problemMessage } from '../../core/util/errors';
import { IconComponent } from '../../shared/ui/icon';

/** Create/edit product with variants, image upload and AI-generated copy + SEO. */
@Component({
  selector: 'ht-product-form-page',
  imports: [ReactiveFormsModule, RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './product-form.page.html',
})
export class ProductFormPage implements OnInit {
  readonly id = input<string>();
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(AdminApi);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  protected readonly facets = toSignal(inject(CatalogApi).facets().pipe(catchError(() => of(null as Facets | null))));
  protected readonly isEdit = computed(() => !!this.id() && this.id() !== 'new');
  protected readonly saving = signal(false);
  protected readonly generating = signal(false);
  protected readonly copySource = signal<string | null>(null);
  protected readonly images = signal<string[]>([]);
  protected readonly slug = signal<string | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(160)]],
    shortDescription: ['', Validators.maxLength(300)],
    description: [''],
    categoryId: this.fb.control<number | null>(null, Validators.required),
    brandId: this.fb.control<number | null>(null),
    compareAtPrice: this.fb.control<number | null>(null),
    featured: [false],
    active: [true],
    tags: [''],
    seoTitle: ['', Validators.maxLength(160)],
    seoDescription: ['', Validators.maxLength(320)],
    keywords: [''],
    tone: ['friendly'],
    variants: this.fb.array([this.variantGroup()]),
  });

  get variants(): FormArray {
    return this.form.controls.variants;
  }

  ngOnInit() {
    if (!this.isEdit()) return;
    this.api.product(Number(this.id())).subscribe({
      next: (p) => this.fill(p),
      error: () => this.toast.error('Product not found'),
    });
  }

  addVariant() {
    this.variants.push(this.variantGroup());
  }

  removeVariant(i: number) {
    if (this.variants.length > 1) this.variants.removeAt(i);
  }

  upload(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.api.upload(file).subscribe({
      next: (r) => this.images.update((list) => [...list, r.url]),
      error: (e) => this.toast.error(problemMessage(e)),
    });
  }

  removeImage(url: string) {
    this.images.update((list) => list.filter((u) => u !== url));
  }

  generateCopy() {
    const v = this.form.getRawValue();
    if (!v.name.trim()) {
      this.toast.error('Enter a product name first');
      return;
    }
    const category = this.facets()?.categories.find((c) => c.id === v.categoryId)?.name ?? '';
    const brand = this.facets()?.brands.find((b) => b.id === v.brandId)?.name ?? '';
    this.generating.set(true);
    this.api.productCopy({ name: v.name, category, brand, keywords: v.keywords, tone: v.tone }).subscribe({
      next: (c) => {
        this.form.patchValue({
          shortDescription: c.shortDescription,
          description: c.description,
          seoTitle: c.seoTitle,
          seoDescription: c.seoDescription,
          tags: c.tags.join(', '),
        });
        this.copySource.set(c.source);
        this.generating.set(false);
        this.toast.success(c.source === 'ai' ? 'AI copy generated — review before saving' : 'AI offline — generated from a template');
      },
      error: (e) => {
        this.generating.set(false);
        this.toast.error(problemMessage(e));
      },
    });
  }

  save() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toast.error('Please fix the highlighted fields');
      return;
    }
    const v = this.form.getRawValue();
    const req: ProductUpsert = {
      name: v.name,
      slug: this.slug(),
      shortDescription: v.shortDescription,
      description: v.description,
      categoryId: v.categoryId!,
      brandId: v.brandId,
      compareAtPrice: v.compareAtPrice || null,
      featured: v.featured,
      active: v.active,
      tags: v.tags.split(',').map((t) => t.trim()).filter(Boolean),
      seoTitle: v.seoTitle,
      seoDescription: v.seoDescription,
      images: this.images(),
      variants: v.variants.map((x) => ({ ...x, color: x.color || null, size: x.size || null })),
    };
    this.saving.set(true);
    const call = this.isEdit() ? this.api.updateProduct(Number(this.id()), req) : this.api.createProduct(req);
    call.subscribe({
      next: (p) => {
        this.toast.success(this.isEdit() ? 'Product updated' : 'Product created');
        this.router.navigate(['/admin/products', p.id]);
        this.saving.set(false);
        if (!this.isEdit()) return;
        this.fill(p);
      },
      error: (e) => {
        this.saving.set(false);
        this.toast.error(problemMessage(e));
      },
    });
  }

  invalid(path: string): boolean {
    const c = this.form.get(path);
    return !!c && c.touched && c.invalid;
  }

  private variantGroup(v?: Variant) {
    return this.fb.group({
      id: this.fb.control<number | null>(v?.id ?? null),
      sku: [v?.sku ?? '', [Validators.required, Validators.maxLength(64)]],
      name: [v?.name ?? 'Default', [Validators.required, Validators.maxLength(120)]],
      color: [v?.color ?? ''],
      size: [v?.size ?? ''],
      price: [v?.price ?? 0, [Validators.required, Validators.min(0.01)]],
      stock: [v?.stock ?? 0, [Validators.required, Validators.min(0)]],
    });
  }

  private fill(p: ProductDetail) {
    this.slug.set(p.slug);
    this.images.set(p.images.map((i) => i.url));
    this.variants.clear();
    p.variants.forEach((v) => this.variants.push(this.variantGroup(v)));
    this.form.patchValue({
      name: p.name,
      shortDescription: p.shortDescription,
      description: p.description,
      categoryId: p.category.id,
      brandId: p.brand?.id ?? null,
      compareAtPrice: p.compareAtPrice,
      featured: p.featured,
      active: p.active,
      tags: p.tags.join(', '),
      seoTitle: p.seoTitle ?? '',
      seoDescription: p.seoDescription ?? '',
    });
  }
}
