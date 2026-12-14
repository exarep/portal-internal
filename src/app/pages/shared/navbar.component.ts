import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgbCollapse, NgbDropdownModule } from '@ng-bootstrap/ng-bootstrap';
import { SessionService } from '../../services/session.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive, NgbCollapse, NgbDropdownModule],
  template: `
    <nav class="navbar navbar-expand-md navbar-dark bg-dark mb-4">
      <div class="container">
        <a class="navbar-brand" routerLink="/">Exarep Internal</a>
        <button
          class="navbar-toggler"
          type="button"
          aria-label="Toggle navigation"
          [attr.aria-expanded]="!collapsed()"
          (click)="collapsed.set(!collapsed())"
        >
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="navbar-collapse" [ngbCollapse]="collapsed()">
          @if (session.authenticated()) {
            <ul class="navbar-nav me-auto">
              <li class="nav-item">
                <a
                  class="nav-link"
                  routerLink="/customers"
                  routerLinkActive="active"
                  (click)="collapsed.set(true)"
                  >Customers</a
                >
              </li>
            </ul>
            <div ngbDropdown class="nav-item" placement="bottom-end">
              <button type="button" class="btn btn-link nav-link text-light" ngbDropdownToggle>
                {{ session.userName() }}
              </button>
              <div ngbDropdownMenu>
                <span class="dropdown-item-text small text-body-secondary">
                  {{
                    session.canWrite()
                      ? 'Can view and change customers'
                      : session.canRead()
                        ? 'Can view customers'
                        : 'No customer access'
                  }}
                </span>
                <div class="dropdown-divider"></div>
                <button type="button" ngbDropdownItem (click)="session.signOut()">Sign out</button>
              </div>
            </div>
          }
        </div>
      </div>
    </nav>
  `,
})
export class NavbarComponent {
  protected readonly session = inject(SessionService);
  protected readonly collapsed = signal(true);
}
