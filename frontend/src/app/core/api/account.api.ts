import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  Address,
  AddressRequest,
  AlertType,
  AuthResponse,
  CheckoutRequest,
  Coupon,
  Loyalty,
  NotificationFeed,
  Order,
  OrderSummary,
  Page,
  ProductAlert,
  ProductSummary,
  Quote,
  Review,
  ShippingMethod,
  User,
} from '../models';
import { API_BASE } from './api-base';

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE)}/auth`;

  login(email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.base}/login`, { email, password });
  }

  register(fullName: string, email: string, password: string) {
    return this.http.post<AuthResponse>(`${this.base}/register`, { fullName, email, password });
  }

  me() {
    return this.http.get<User>(`${this.base}/me`);
  }

  updateProfile(fullName: string, phone: string | null) {
    return this.http.patch<User>(`${this.base}/me`, { fullName, phone });
  }

  changePassword(currentPassword: string, newPassword: string) {
    return this.http.post<void>(`${this.base}/change-password`, { currentPassword, newPassword });
  }
}

@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly http = inject(HttpClient);
  private readonly base = inject(API_BASE);

  addresses() {
    return this.http.get<Address[]>(`${this.base}/addresses`);
  }

  createAddress(req: AddressRequest) {
    return this.http.post<Address>(`${this.base}/addresses`, req);
  }

  deleteAddress(id: number) {
    return this.http.delete<void>(`${this.base}/addresses/${id}`);
  }

  quote(couponCode: string | null, shippingMethod: ShippingMethod, pointsToRedeem: number) {
    return this.http.post<Quote>(`${this.base}/checkout/quote`, { couponCode, shippingMethod, pointsToRedeem });
  }

  checkout(req: CheckoutRequest) {
    return this.http.post<Order>(`${this.base}/checkout`, req);
  }

  orders(page = 0) {
    return this.http.get<Page<OrderSummary>>(`${this.base}/orders`, { params: { page, size: 10 } });
  }

  order(number: string) {
    return this.http.get<Order>(`${this.base}/orders/${number}`);
  }

  cancelOrder(number: string) {
    return this.http.post<Order>(`${this.base}/orders/${number}/cancel`, {});
  }

  requestReturn(number: string, reason: string) {
    return this.http.post<Order>(`${this.base}/orders/${number}/return`, { reason });
  }

  review(productId: number, rating: number, title: string, body: string) {
    return this.http.post<Review>(`${this.base}/products/${productId}/reviews`, { rating, title, body });
  }

  wishlist() {
    return this.http.get<ProductSummary[]>(`${this.base}/wishlist`);
  }

  wishlistIds() {
    return this.http.get<number[]>(`${this.base}/wishlist/ids`);
  }

  addToWishlist(productId: number) {
    return this.http.put<void>(`${this.base}/wishlist/${productId}`, {});
  }

  removeFromWishlist(productId: number) {
    return this.http.delete<void>(`${this.base}/wishlist/${productId}`);
  }

  alerts() {
    return this.http.get<ProductAlert[]>(`${this.base}/alerts`);
  }

  createAlert(productId: number, type: AlertType, targetPrice: number | null) {
    return this.http.post<ProductAlert>(`${this.base}/alerts`, { productId, type, targetPrice });
  }

  deleteAlert(id: number) {
    return this.http.delete<void>(`${this.base}/alerts/${id}`);
  }

  notifications() {
    return this.http.get<NotificationFeed>(`${this.base}/notifications`);
  }

  readAllNotifications() {
    return this.http.post<void>(`${this.base}/notifications/read-all`, {});
  }

  loyalty() {
    return this.http.get<Loyalty>(`${this.base}/loyalty`);
  }

  activeCoupons() {
    return this.http.get<Coupon[]>(`${this.base}/coupons/active`);
  }
}
