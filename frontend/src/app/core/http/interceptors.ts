import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, tap, throwError } from 'rxjs';
import { API_BASE } from '../api/api-base';
import { AuthStore } from '../state/auth.store';
import { CartStore } from '../state/cart.store';

/** Adds the JWT to API calls. */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthStore).token();
  const base = inject(API_BASE);
  if (token && req.url.startsWith(base)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req);
};

/** Sends and remembers the guest cart id (X-Cart-Id). */
export const cartInterceptor: HttpInterceptorFn = (req, next) => {
  const base = inject(API_BASE);
  if (!req.url.startsWith(`${base}/cart`)) return next(req);
  const cart = inject(CartStore);
  const auth = inject(AuthStore);
  const id = cart.guestCartId();
  if (id && !auth.isLoggedIn()) req = req.clone({ setHeaders: { 'X-Cart-Id': id } });
  return next(req).pipe(
    tap((event) => {
      if (event instanceof HttpResponse && !auth.isLoggedIn()) {
        const header = event.headers.get('X-Cart-Id');
        if (header) cart.rememberCartId(header);
      }
    }),
  );
};

/** Signs the user out when the token is rejected. */
export const sessionExpiryInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && auth.isLoggedIn()) {
        auth.logout(false);
      }
      return throwError(() => error);
    }),
  );
};
