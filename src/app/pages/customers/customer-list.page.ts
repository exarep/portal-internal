import { Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NgbModal, NgbPagination } from '@ng-bootstrap/ng-bootstrap';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  switchMap,
  tap,
} from 'rxjs';
import { Customer, CUSTOMER_TYPE_LABELS, CustomerList, CustomerType } from '../../models/customer';
import { errorMessages } from '../../services/api-error';
import { CustomerService } from '../../services/customer.service';
import { SessionService } from '../../services/session.service';
import { ToastService } from '../../services/toast.service';
import { ConfirmModalComponent } from '../shared/confirm-modal.component';

const PAGE_SIZE = 20;

interface ListState {
  type?: CustomerType;
  search: string;
  /** One-based, as shown in the pagination control. */
  page: number;
}

@Component({
  selector: 'app-customer-list',
  imports: [ReactiveFormsModule, RouterLink, NgbPagination],
  templateUrl: './customer-list.page.html',
})
export class CustomerListPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly customers = inject(CustomerService);
  private readonly modal = inject(NgbModal);
  private readonly toasts = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly session = inject(SessionService);

  protected readonly labels = CUSTOMER_TYPE_LABELS;
  protected readonly pageSize = PAGE_SIZE;
  protected readonly searchControl = new FormControl('', { nonNullable: true });

  /** The filters live in the URL so a filtered list can be bookmarked and Back works. */
  protected readonly state = toSignal(
    this.route.queryParamMap.pipe(
      map((params): ListState => {
        const type = params.get('type');
        return {
          type: type === 'INDIVIDUAL' || type === 'BUSINESS' ? type : undefined,
          search: params.get('search') ?? '',
          page: Math.max(1, Number(params.get('page')) || 1),
        };
      }),
    ),
    { requireSync: true },
  );

  protected readonly loading = signal(true);
  protected readonly errors = signal<string[]>([]);
  protected readonly result = signal<CustomerList | undefined>(undefined);
  protected readonly rows = computed(() => this.result()?.customers ?? []);
  private readonly refresh$ = new BehaviorSubject<void>(undefined);

  ngOnInit(): void {
    this.searchControl.setValue(this.state().search, { emitEvent: false });

    this.searchControl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
      .subscribe((search) => this.navigate({ search, page: 1 }));

    combineLatest([this.route.queryParamMap, this.refresh$])
      .pipe(
        map(() => this.state()),
        tap(() => {
          this.loading.set(true);
          this.errors.set([]);
        }),
        switchMap((state) =>
          this.customers
            .list({ type: state.type, search: state.search, page: state.page - 1, size: PAGE_SIZE })
            .pipe(
              catchError((error) => {
                this.errors.set(errorMessages(error));
                return of(undefined);
              }),
            ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((result) => {
        this.result.set(result);
        this.loading.set(false);
      });
  }

  protected setType(type: CustomerType | undefined): void {
    this.navigate({ type, page: 1 });
  }

  protected setPage(page: number): void {
    this.navigate({ page });
  }

  protected detail(customer: Customer): string {
    return customer.customerType === 'INDIVIDUAL'
      ? (customer.dateOfBirth ?? '')
      : [customer.dbaName, customer.taxId].filter(Boolean).join(' · ');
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
            if (this.rows().length === 1 && this.state().page > 1) {
              this.navigate({ page: this.state().page - 1 });
            } else {
              this.refresh$.next();
            }
          },
          error: (error) => this.toasts.error(errorMessages(error).join(' ')),
        }),
      () => undefined,
    );
  }

  private navigate(change: Partial<ListState>): void {
    const next = { ...this.state(), ...change };
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        type: next.type ?? null,
        search: next.search || null,
        page: next.page > 1 ? next.page : null,
      },
    });
  }
}
