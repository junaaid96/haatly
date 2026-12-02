import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommandPaletteStore } from './core/state/command-palette.store';
import { SessionService } from './core/state/session.service';
import { CommandPaletteComponent } from './layout/command-palette';
import { ToastHostComponent } from './shared/ui/toast-host';

@Component({
  selector: 'ht-root',
  imports: [RouterOutlet, ToastHostComponent, CommandPaletteComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '(document:keydown)': 'onKeydown($event)' },
  template: `
    <router-outlet />
    <ht-command-palette />
    <ht-toast-host />
  `,
})
export class App implements OnInit {
  private readonly session = inject(SessionService);
  private readonly palette = inject(CommandPaletteStore);

  ngOnInit() {
    this.session.init();
  }

  onKeydown(event: KeyboardEvent) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      this.palette.toggle();
    }
  }
}
