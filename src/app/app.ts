import { Component, inject, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgbToast } from '@ng-bootstrap/ng-bootstrap';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { NavbarComponent } from './pages/shared/navbar.component';
import { ToastService } from './services/toast.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, NgbToast],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private readonly oidc = inject(OidcSecurityService);
  protected readonly toasts = inject(ToastService);

  ngOnInit(): void {
    // Completes the sign-in redirect, or restores the session from storage.
    this.oidc.checkAuth().subscribe();
  }
}
