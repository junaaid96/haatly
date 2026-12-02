import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AssistantWidgetComponent } from './assistant-widget';
import { FooterComponent } from './footer';
import { HeaderComponent } from './header';

@Component({
  selector: 'ht-shop-layout',
  imports: [RouterOutlet, HeaderComponent, FooterComponent, AssistantWidgetComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ht-header />
    <main class="min-h-[60vh]"><router-outlet /></main>
    <ht-footer />
    <ht-assistant-widget />
  `,
})
export class ShopLayoutComponent {}
