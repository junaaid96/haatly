import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { BrowserStorage } from '../util/browser-storage';

@Injectable({ providedIn: 'root' })
export class ThemeStore {
  private readonly storage = inject(BrowserStorage);
  private readonly document = inject(DOCUMENT);
  readonly dark = signal(this.document.documentElement.classList.contains('dark'));

  toggle() {
    this.set(!this.dark());
  }

  set(dark: boolean) {
    this.dark.set(dark);
    this.document.documentElement.classList.toggle('dark', dark);
    this.storage.set('ht.theme', dark ? 'dark' : 'light');
  }
}
