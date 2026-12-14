import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgbDateAdapter, NgbInputDatepicker } from '@ng-bootstrap/ng-bootstrap';
import {
  Customer,
  CustomerRequest,
  CustomerType,
  CUSTOMER_TYPE_LABELS,
} from '../../models/customer';
import { errorMessages } from '../../services/api-error';
import { CustomerService } from '../../services/customer.service';
import { ToastService } from '../../services/toast.service';
import { IsoDateAdapter } from '../shared/iso-date-adapter';

/** Same rules as the API, so most mistakes are caught before saving. */
const TAX_ID = /^[0-9]{2}-[0-9]{7}$/;

function today() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

@Component({
  selector: 'app-customer-form',
  imports: [ReactiveFormsModule, RouterLink, NgbInputDatepicker],
  providers: [{ provide: NgbDateAdapter, useClass: IsoDateAdapter }],
  templateUrl: './customer-form.page.html',
})
export class CustomerFormPage implements OnInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly customers = inject(CustomerService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastService);

  /** Route parameter; absent when creating. */
  readonly customerId = input<string>();
  /** Query parameter used when creating. */
  readonly type = input<string>();

  protected readonly labels = CUSTOMER_TYPE_LABELS;
  protected readonly maxDate = today();
  protected readonly minDate = { year: 1900, month: 1, day: 1 };
  protected readonly editing = computed(() => this.customerId() !== undefined);
  protected readonly customerType = signal<CustomerType>('INDIVIDUAL');
  protected readonly original = signal<Customer | undefined>(undefined);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly errors = signal<string[]>([]);

  protected readonly individual = this.fb.group({
    firstName: ['', Validators.required],
    lastName: ['', Validators.required],
    dateOfBirth: this.fb.control<string | null>(null),
  });

  protected readonly business = this.fb.group({
    legalName: ['', Validators.required],
    dbaName: [''],
    taxId: ['', Validators.pattern(TAX_ID)],
  });

  ngOnInit(): void {
    const customerId = this.customerId();
    if (customerId === undefined) {
      this.customerType.set(this.type() === 'BUSINESS' ? 'BUSINESS' : 'INDIVIDUAL');
      return;
    }
    this.loading.set(true);
    this.customers.get(Number(customerId)).subscribe({
      next: (customer) => {
        this.original.set(customer);
        this.customerType.set(customer.customerType);
        if (customer.customerType === 'INDIVIDUAL') {
          this.individual.setValue({
            firstName: customer.firstName,
            lastName: customer.lastName,
            dateOfBirth: customer.dateOfBirth,
          });
        } else {
          this.business.setValue({
            legalName: customer.legalName,
            dbaName: customer.dbaName ?? '',
            taxId: customer.taxId ?? '',
          });
        }
        this.loading.set(false);
      },
      error: (error) => {
        this.errors.set(errorMessages(error));
        this.loading.set(false);
      },
    });
  }

  protected setType(type: CustomerType): void {
    if (!this.editing()) {
      this.customerType.set(type);
    }
  }

  protected invalid(control: { invalid: boolean; touched: boolean }): boolean {
    return control.invalid && control.touched;
  }

  protected save(): void {
    const details = this.customerType() === 'INDIVIDUAL' ? this.individual : this.business;
    if (details.invalid) {
      details.markAllAsTouched();
      return;
    }
    const request = this.request();
    const customerId = this.customerId();
    this.saving.set(true);
    this.errors.set([]);
    const save$ =
      customerId === undefined
        ? this.customers.create(request)
        : this.customers.update(Number(customerId), request);
    save$.subscribe({
      next: (customer) => {
        this.toasts.success(`Saved ${customer.displayName}`);
        this.router.navigate(['/customers', customer.customerId]);
      },
      error: (error) => {
        this.errors.set(errorMessages(error));
        this.saving.set(false);
      },
    });
  }

  protected cancelLink(): unknown[] {
    const customerId = this.customerId();
    return customerId === undefined ? ['/customers'] : ['/customers', customerId];
  }

  private request(): CustomerRequest {
    if (this.customerType() === 'INDIVIDUAL') {
      const { firstName, lastName, dateOfBirth } = this.individual.getRawValue();
      return { customerType: 'INDIVIDUAL', firstName, lastName, dateOfBirth: dateOfBirth || null };
    }
    const { legalName, dbaName, taxId } = this.business.getRawValue();
    return {
      customerType: 'BUSINESS',
      legalName,
      dbaName: dbaName.trim() || null,
      taxId: taxId.trim() || null,
    };
  }
}
