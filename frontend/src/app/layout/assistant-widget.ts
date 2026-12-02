import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, ElementRef, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Bundle } from '../core/models';
import { ASSISTANT_SUGGESTIONS, AssistantStore } from '../core/state/assistant.store';
import { CartActions } from '../core/state/cart-actions.service';
import { ChatMarkdownPipe } from '../shared/ui/chat-markdown.pipe';
import { IconComponent } from '../shared/ui/icon';

/** Floating AI shopping assistant (Spring AI tool-calling on the backend). */
@Component({
  selector: 'ht-assistant-widget',
  imports: [RouterLink, CurrencyPipe, IconComponent, ChatMarkdownPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './assistant-widget.html',
})
export class AssistantWidgetComponent {
  protected readonly store = inject(AssistantStore);
  protected readonly cart = inject(CartActions);
  protected readonly suggestions = ASSISTANT_SUGGESTIONS;
  protected readonly draft = signal('');
  private readonly scroller = viewChild<ElementRef<HTMLElement>>('scroller');

  constructor() {
    effect(() => {
      this.store.messages();
      this.store.busy();
      const el = this.scroller()?.nativeElement;
      if (el) queueMicrotask(() => el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' }));
    });
  }

  addBundle(bundle: Bundle) {
    this.cart.addAll(bundle.items.map((i) => i.product));
  }

  send() {
    this.store.ask(this.draft());
    this.draft.set('');
  }
}
