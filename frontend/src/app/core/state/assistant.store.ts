import { inject, Injectable, signal } from '@angular/core';
import { AiApi } from '../api/ai.api';
import { AiStatus, Bundle, ProductSummary } from '../models';
import { problemMessage } from '../util/errors';

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  products?: ProductSummary[];
  bundle?: Bundle | null;
  offline?: boolean;
}

const GREETING: ChatMessage = {
  role: 'assistant',
  text: "Hi! I'm Haatly's shopping assistant. Tell me what you need — e.g. \"a home office setup under $500\" or \"a quiet mouse for my laptop\" — and I'll find products or build a cart for you.",
};

export const ASSISTANT_SUGGESTIONS = [
  'Build me a home office setup under $500',
  'Gift ideas for a coffee lover under $100',
  'Best rated headphones for travel',
  'Camping essentials for a weekend trip',
];

/** Conversation state for the floating AI shopping assistant. */
@Injectable({ providedIn: 'root' })
export class AssistantStore {
  private readonly api = inject(AiApi);
  private conversationId: string | null = null;

  readonly open = signal(false);
  readonly busy = signal(false);
  readonly messages = signal<ChatMessage[]>([GREETING]);
  readonly status = signal<AiStatus | null>(null);

  toggle(open = !this.open()) {
    this.open.set(open);
    if (open && !this.status()) this.refreshStatus();
  }

  refreshStatus() {
    this.api.status().subscribe({ next: (s) => this.status.set(s), error: () => this.status.set(null) });
  }

  ask(text: string) {
    const message = text.trim();
    if (!message || this.busy()) return;
    this.open.set(true);
    this.messages.update((m) => [...m, { role: 'user', text: message }]);
    this.busy.set(true);
    this.api.chat(message, this.conversationId).subscribe({
      next: (r) => {
        this.conversationId = r.conversationId;
        this.messages.update((m) => [
          ...m,
          { role: 'assistant', text: r.reply, products: r.products, bundle: r.bundle, offline: r.mode === 'offline' },
        ]);
        this.busy.set(false);
      },
      error: (e) => {
        this.messages.update((m) => [...m, { role: 'assistant', text: problemMessage(e), offline: true }]);
        this.busy.set(false);
      },
    });
  }

  reset() {
    this.conversationId = null;
    this.messages.set([GREETING]);
  }
}
