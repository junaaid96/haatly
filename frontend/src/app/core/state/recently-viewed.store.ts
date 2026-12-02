import { inject, Injectable, signal } from '@angular/core';
import { BrowserStorage } from '../util/browser-storage';

const MAX = 12;

@Injectable({ providedIn: 'root' })
export class RecentlyViewedStore {
  private readonly storage = inject(BrowserStorage);
  readonly ids = signal<number[]>(this.storage.get<number[]>('ht.recent', []));

  track(id: number) {
    const next = [id, ...this.ids().filter((x) => x !== id)].slice(0, MAX);
    this.ids.set(next);
    this.storage.set('ht.recent', next);
  }
}
