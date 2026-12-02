import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { AiStatus, Bundle, ChatReply, SmartSearchResult } from '../models';
import { API_BASE } from './api-base';

@Injectable({ providedIn: 'root' })
export class AiApi {
  private readonly http = inject(HttpClient);
  private readonly base = `${inject(API_BASE)}/ai`;

  status() {
    return this.http.get<AiStatus>(`${this.base}/status`);
  }

  chat(message: string, conversationId: string | null) {
    return this.http.post<ChatReply>(`${this.base}/chat`, { message, conversationId });
  }

  search(q: string, limit = 12) {
    return this.http.get<SmartSearchResult>(`${this.base}/search`, { params: { q, limit } });
  }

  bundle(need: string, budget: number) {
    return this.http.post<Bundle>(`${this.base}/bundle`, { need, budget });
  }
}
