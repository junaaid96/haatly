import { computed, inject, Injectable, signal } from '@angular/core';
import { BrowserStorage } from '../util/browser-storage';
import { ToastService } from './toast.service';

export const MAX_COMPARE = 4;

@Injectable({ providedIn: 'root' })
export class CompareStore {
  private readonly storage = inject(BrowserStorage);
  private readonly toast = inject(ToastService);
  readonly ids = signal<number[]>(this.storage.get<number[]>('ht.compare', []));
  readonly count = computed(() => this.ids().length);

  has(id: number) {
    return this.ids().includes(id);
  }

  toggle(id: number) {
    if (this.has(id)) {
      this.save(this.ids().filter((x) => x !== id));
      return;
    }
    if (this.ids().length >= MAX_COMPARE) {
      this.toast.error(`You can compare up to ${MAX_COMPARE} products`);
      return;
    }
    this.save([...this.ids(), id]);
    this.toast.info('Added to comparison', { label: 'Compare now', link: '/compare' });
  }

  clear() {
    this.save([]);
  }

  private save(ids: number[]) {
    this.ids.set(ids);
    this.storage.set('ht.compare', ids);
  }
}
