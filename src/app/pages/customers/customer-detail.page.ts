import { DatePipe } from '@angular/common';
import { Component, inject, input, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Customer, CUSTOMER_TYPE_LABELS } from '../../models/customer';
import { errorMessages } from '../../services/api-error';
import { CustomerService } from '../../services/customer.service';
import { SessionService } from '../../services/session.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../shared/confirm-modal.component';

@Component({
  selector: 'app-customer-detail',
  imports: [RouterLink, DatePipe],
  templateUrl: './customer-detail.page.html',
})
export class CustomerDetailPage implements OnInit {
  private readonly customers = inject(CustomerService);
  private readonly router = inject(Router);
  private readonly modal = inject(NgbModal);
  private readonly toasts = inject(ToastService);
  protected readonly session = inject(SessionService);
  protected readonly labels = CUSTOMER_TYPE_LABELS;

  /** Bound from the route parameter. */
  readonly customerId = input.required<string>();

  protected readonly customer = signal<Customer | undefined>(undefined);
  protected readonly errors = signal<string[]>([]);

  ngOnInit(): void {
    this.customers.get(Number(this.customerId())).subscribe({
      next: (customer) => this.customer.set(customer),
      error: (error) => this.errors.set(errorMessages(error)),
    });
  }

  protected confirmDelete(customer: Customer): void {
    const ref = this.modal.open(ConfirmModalComponent);
    ref.componentInstance.title = 'Delete customer';
    ref.componentInstance.message = `Delete ${customer.displayName}? This cannot be undone.`;
    ref.componentInstance.confirmLabel = 'Delete';
    ref.result.then(
      () =>
        this.customers.delete(customer.customerId).subscribe({
          next: () => {
            this.toasts.success(`Deleted ${customer.displayName}`);
            this.router.navigate(['/customers']);
          },
          error: (error) => this.toasts.error(errorMessages(error).join(' ')),
        }),
      () => undefined,
    );
  }
}
