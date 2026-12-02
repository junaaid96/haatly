import { HttpErrorResponse } from '@angular/common/http';
import { ProblemDetail } from '../models';

/** Extracts a human-readable message from an RFC 9457 ProblemDetail error. */
export function problemMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (error instanceof HttpErrorResponse) {
    const body = error.error as ProblemDetail | null;
    if (body?.errors) return Object.values(body.errors)[0] ?? body.detail ?? fallback;
    if (body?.detail) return body.detail;
    if (error.status === 0) return 'Cannot reach the Haatly API. Is the backend running on port 8081?';
  }
  return fallback;
}
