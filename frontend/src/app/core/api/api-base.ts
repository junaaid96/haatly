import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/** Base URL of the Haatly REST API. */
export const API_BASE = new InjectionToken<string>('API_BASE', {
  providedIn: 'root',
  factory: () => `${environment.apiUrl}/api`,
});
