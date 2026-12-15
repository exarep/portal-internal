import { Component, effect, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from '../services/session.service';

/**
 * Where the identity provider sends the browser after sign-in. The route has no auth guard:
 * App's checkAuth() completes the sign-in here, then returns to the page the user first asked for.
 */
@Component({
  selector: 'app-callback',
  template: `
    <div class="d-flex justify-content-center align-items-center gap-2 py-5 text-body-secondary">
      <div class="spinner-border spinner-border-sm" aria-hidden="true"></div>
      <span role="status">Signing in…</span>
    </div>
  `,
})
export class CallbackPage {
  private readonly router = inject(Router);
  private readonly session = inject(SessionService);

  constructor() {
    // Fallback when there is no saved page to return to, such as a bookmarked callback URL.
    effect(() => {
      if (
        this.session.authenticated() &&
        !this.router.currentNavigation() &&
        this.router.url.startsWith('/callback')
      ) {
        this.router.navigateByUrl('/customers', { replaceUrl: true });
      }
    });
  }
}
