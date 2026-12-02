import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CommandPaletteStore {
  readonly open = signal(false);

  toggle(open = !this.open()) {
    this.open.set(open);
  }
}
