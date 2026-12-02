import { isPlatformBrowser } from '@angular/common';
import { inject, Injectable, PLATFORM_ID } from '@angular/core';

/** SSR-safe wrapper around localStorage. */
@Injectable({ providedIn: 'root' })
export class BrowserStorage {
  readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  get<T>(key: string, fallback: T): T {
    if (!this.isBrowser) return fallback;
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  }

  set(key: string, value: unknown): void {
    if (this.isBrowser) localStorage.setItem(key, JSON.stringify(value));
  }

  remove(key: string): void {
    if (this.isBrowser) localStorage.removeItem(key);
  }
}
