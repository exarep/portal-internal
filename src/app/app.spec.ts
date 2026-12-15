import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { BehaviorSubject, of } from 'rxjs';
import { App } from './app';

/** Stands in for the OIDC client so the shell renders without a provider. */
function fakeOidc(authenticated: boolean, payload: object = {}) {
  return {
    isAuthenticated$: new BehaviorSubject({
      isAuthenticated: authenticated,
      allConfigsAuthenticated: [],
    }),
    checkAuth: vi.fn(() => of({ isAuthenticated: authenticated })),
    // Returns an Observable, like the real client.
    getPayloadFromAccessToken: () => of(payload),
    logoff: vi.fn(() => of(null)),
  };
}

function setup(oidc: ReturnType<typeof fakeOidc>) {
  TestBed.configureTestingModule({
    imports: [App],
    providers: [provideRouter([]), { provide: OidcSecurityService, useValue: oidc }],
  });
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  return fixture.nativeElement as HTMLElement;
}

describe('App', () => {
  it('checks the session on start', () => {
    const oidc = fakeOidc(false);
    setup(oidc);
    expect(oidc.checkAuth).toHaveBeenCalled();
  });

  it('hides the menu when signed out', () => {
    const element = setup(fakeOidc(false));
    expect(element.querySelector('.navbar-brand')?.textContent).toContain('Exarep Internal');
    expect(element.textContent).not.toContain('Customers');
  });

  it('shows the user and the customers link when signed in', () => {
    const element = setup(
      fakeOidc(true, { name: 'Pat Lee', realm_access: { roles: ['customer-read'] } }),
    );
    expect(element.textContent).toContain('Customers');
    expect(element.textContent).toContain('Pat Lee');
  });
});
