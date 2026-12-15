import { computed, inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { map, of, switchMap } from 'rxjs';

export const Roles = {
  CUSTOMER_READ: 'customer-read',
  CUSTOMER_WRITE: 'customer-write',
} as const;

interface TokenClaims {
  preferred_username?: string;
  name?: string;
  groups?: string[];
  roles?: string[];
  realm_access?: { roles?: string[] };
}

/**
 * The signed-in user. Roles only decide what the UI offers; api-customer enforces them on every request.
 */
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly oidc = inject(OidcSecurityService);

  readonly authenticated = toSignal(
    this.oidc.isAuthenticated$.pipe(map((result) => result.isAuthenticated)),
    {
      initialValue: false,
    },
  );

  private readonly claims = toSignal(
    this.oidc.isAuthenticated$.pipe(
      switchMap((result) =>
        result.isAuthenticated ? this.oidc.getPayloadFromAccessToken() : of(undefined),
      ),
      map((payload) => (payload ?? {}) as TokenClaims),
    ),
    { initialValue: {} as TokenClaims },
  );

  readonly userName = computed(() => this.claims().name ?? this.claims().preferred_username ?? '');

  /** Roles from the standard places providers put them: realm_access.roles (Keycloak), roles, or groups. */
  readonly roles = computed(() => {
    const claims = this.claims();
    return new Set([
      ...(claims.realm_access?.roles ?? []),
      ...(claims.roles ?? []),
      ...(claims.groups ?? []),
    ]);
  });

  readonly canRead = computed(() => this.roles().has(Roles.CUSTOMER_READ));
  readonly canWrite = computed(() => this.roles().has(Roles.CUSTOMER_WRITE));

  signOut(): void {
    this.oidc.logoff().subscribe();
  }
}
