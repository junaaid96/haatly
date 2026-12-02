import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Banner,
  Brand,
  Category,
  Comparison,
  Facets,
  Page,
  ProductDetail,
  ProductSummary,
  Review,
  ReviewInsights,
  ReviewStats,
} from '../models';
import { API_BASE } from './api-base';

export interface ProductQuery {
  q?: string;
  category?: string;
  brand?: string[];
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  inStock?: boolean;
  onSale?: boolean;
  featured?: boolean;
  sort?: string;
  page?: number;
  size?: number;
}

@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE)}/catalog`;

  banners() {
    return this.http.get<Banner[]>(`${this.base}/banners`);
  }

  categories() {
    return this.http.get<Category[]>(`${this.base}/categories`);
  }

  brands() {
    return this.http.get<Brand[]>(`${this.base}/brands`);
  }

  facets() {
    return this.http.get<Facets>(`${this.base}/facets`);
  }

  products(query: ProductQuery) {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null || value === '' || value === false) continue;
      if (Array.isArray(value)) value.forEach((v) => (params = params.append(key, v)));
      else params = params.set(key, String(value));
    }
    return this.http.get<Page<ProductSummary>>(`${this.base}/products`, { params });
  }

  product(slug: string) {
    return this.http.get<ProductDetail>(`${this.base}/products/${slug}`);
  }

  boughtTogether(slug: string) {
    return this.http.get<ProductSummary[]>(`${this.base}/products/${slug}/bought-together`);
  }

  byIds(ids: number[]) {
    return this.http.get<ProductSummary[]>(`${this.base}/products/by-ids`, { params: { ids: ids.join(',') } });
  }

  compare(ids: number[]) {
    return this.http.get<Comparison>(`${this.base}/compare`, { params: { ids: ids.join(',') } });
  }

  reviews(productId: number, page = 0) {
    return this.http.get<Page<Review>>(`${this.base}/products/${productId}/reviews`, { params: { page, size: 5 } });
  }

  reviewStats(productId: number) {
    return this.http.get<ReviewStats>(`${this.base}/products/${productId}/review-stats`);
  }

  reviewInsights(slug: string) {
    return this.http.get<ReviewInsights>(`${this.base}/products/${slug}/review-insights`);
  }
}
