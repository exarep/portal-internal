import { HttpErrorResponse } from '@angular/common/http';

interface Violation {
  field?: string;
  message: string;
}

/** Turns an API error into messages a user can act on. */
export function errorMessages(error: unknown): string[] {
  if (!(error instanceof HttpErrorResponse)) {
    return ['Something went wrong. Please try again.'];
  }
  const body = error.error;
  if (error.status === 400 && Array.isArray(body?.violations) && body.violations.length > 0) {
    return (body.violations as Violation[]).map((v) => v.message);
  }
  switch (error.status) {
    case 0:
      return ['The customer service is not reachable.'];
    case 401:
      return ['Your session has expired. Sign in again.'];
    case 403:
      return ['You do not have permission to do that.'];
    case 404:
      return ['That customer no longer exists.'];
    case 409:
      return [body?.detail ?? 'The change conflicts with the current customer.'];
    default:
      return [body?.title ?? `The request failed (${error.status}).`];
  }
}
