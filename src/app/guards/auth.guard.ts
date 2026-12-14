import { CanActivateFn } from '@angular/router';
import { autoLoginPartialRoutesGuard } from 'angular-auth-oidc-client';

/** Sends anyone who is not signed in to the identity provider, then back to the page they asked for. */
export const authGuard: CanActivateFn = autoLoginPartialRoutesGuard;
