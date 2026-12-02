import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Cart } from '../models';
import { API_BASE } from './api-base';

@Injectable({ providedIn: 'root' })
export class CartApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE)}/cart`;

  get() {
    return this.http.get<Cart>(this.base);
  }

  add(variantId: number, quantity: number) {
    return this.http.post<Cart>(`${this.base}/items`, { variantId, quantity });
  }

  addMany(items: { variantId: number; quantity: number }[]) {
    return this.http.post<Cart>(`${this.base}/items/bulk`, { items });
  }

  update(itemId: number, quantity: number) {
    return this.http.patch<Cart>(`${this.base}/items/${itemId}`, { quantity });
  }

  remove(itemId: number) {
    return this.http.delete<Cart>(`${this.base}/items/${itemId}`);
  }

  merge(guestCartId: string) {
    return this.http.post<Cart>(`${this.base}/merge`, { guestCartId });
  }
}
