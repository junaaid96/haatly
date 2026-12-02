import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Banner,
  BannerRequest,
  Brand,
  Category,
  InventoryRow,
  Coupon,
  Dashboard,
  Order,
  OrderStatus,
  OrderSummary,
  Page,
  ProductCopy,
  ProductDetail,
  ProductSummary,
  ProductUpsert,
  User,
} from '../models';
import { API_BASE } from './api-base';

export type CouponRequest = Omit<Coupon, 'id' | 'usedCount'>;

@Injectable({ providedIn: 'root' })
export class AdminApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE)}/admin`;

  dashboard() {
    return this.http.get<Dashboard>(`${this.base}/dashboard`);
  }

  products(q: string, page = 0) {
    return this.http.get<Page<ProductSummary>>(`${this.base}/products`, { params: { q, page, size: 15 } });
  }

  product(id: number) {
    return this.http.get<ProductDetail>(`${this.base}/products/${id}`);
  }

  createProduct(req: ProductUpsert) {
    return this.http.post<ProductDetail>(`${this.base}/products`, req);
  }

  updateProduct(id: number, req: ProductUpsert) {
    return this.http.put<ProductDetail>(`${this.base}/products/${id}`, req);
  }

  archiveProduct(id: number) {
    return this.http.delete<void>(`${this.base}/products/${id}`);
  }

  upload(file: File) {
    const form = new FormData();
    form.append('file', file);
    return this.http.post<{ url: string }>(`${this.base}/uploads`, form);
  }

  createCategory(body: Partial<Category>) {
    return this.http.post<Category>(`${this.base}/categories`, body);
  }

  updateCategory(id: number, body: Partial<Category>) {
    return this.http.put<Category>(`${this.base}/categories/${id}`, body);
  }

  deleteCategory(id: number) {
    return this.http.delete<void>(`${this.base}/categories/${id}`);
  }

  createBrand(body: Partial<Brand>) {
    return this.http.post<Brand>(`${this.base}/brands`, body);
  }

  updateBrand(id: number, body: Partial<Brand>) {
    return this.http.put<Brand>(`${this.base}/brands/${id}`, body);
  }

  deleteBrand(id: number) {
    return this.http.delete<void>(`${this.base}/brands/${id}`);
  }

  inventory(q: string, lowOnly: boolean, page = 0) {
    return this.http.get<Page<InventoryRow>>(`${this.base}/inventory`, { params: { q, lowOnly, page, size: 20 } });
  }

  setStock(variantId: number, stock: number) {
    return this.http.patch<InventoryRow>(`${this.base}/inventory/${variantId}`, { stock });
  }

  banners() {
    return this.http.get<Banner[]>(`${this.base}/banners`);
  }

  createBanner(req: BannerRequest) {
    return this.http.post<Banner>(`${this.base}/banners`, req);
  }

  updateBanner(id: number, req: BannerRequest) {
    return this.http.put<Banner>(`${this.base}/banners/${id}`, req);
  }

  deleteBanner(id: number) {
    return this.http.delete<void>(`${this.base}/banners/${id}`);
  }

  orders(status: OrderStatus | '', q: string, page = 0) {
    let params = new HttpParams().set('page', page).set('size', 15);
    if (status) params = params.set('status', status);
    if (q) params = params.set('q', q);
    return this.http.get<Page<OrderSummary>>(`${this.base}/orders`, { params });
  }

  order(number: string) {
    return this.http.get<Order>(`${this.base}/orders/${number}`);
  }

  updateOrderStatus(number: string, status: OrderStatus, note: string, trackingNumber: string) {
    return this.http.patch<Order>(`${this.base}/orders/${number}/status`, { status, note, trackingNumber });
  }

  users(q: string, page = 0) {
    return this.http.get<Page<User>>(`${this.base}/users`, { params: { q, page, size: 20 } });
  }

  setRole(id: number, role: string) {
    return this.http.patch<User>(`${this.base}/users/${id}/role`, { role });
  }

  setEnabled(id: number, enabled: boolean) {
    return this.http.patch<User>(`${this.base}/users/${id}/enabled`, { enabled });
  }

  coupons() {
    return this.http.get<Coupon[]>(`${this.base}/coupons`);
  }

  createCoupon(req: CouponRequest) {
    return this.http.post<Coupon>(`${this.base}/coupons`, req);
  }

  updateCoupon(id: number, req: CouponRequest) {
    return this.http.put<Coupon>(`${this.base}/coupons/${id}`, req);
  }

  deleteCoupon(id: number) {
    return this.http.delete<void>(`${this.base}/coupons/${id}`);
  }

  productCopy(req: { name: string; category: string; brand: string; keywords: string; tone: string }) {
    return this.http.post<ProductCopy>(`${this.base}/ai/product-copy`, req);
  }

  reindex() {
    return this.http.post<{ indexed: number }>(`${this.base}/ai/reindex`, {});
  }
}
