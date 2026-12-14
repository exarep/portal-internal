export type CustomerType = 'INDIVIDUAL' | 'BUSINESS';

interface CustomerBase {
  customerId: number;
  displayName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerIndividual extends CustomerBase {
  customerType: 'INDIVIDUAL';
  firstName: string;
  lastName: string;
  /** ISO date, for example 1985-04-12. */
  dateOfBirth: string | null;
}

export interface CustomerBusiness extends CustomerBase {
  customerType: 'BUSINESS';
  legalName: string;
  dbaName: string | null;
  /** Federal EIN, for example 12-3456789. */
  taxId: string | null;
}

export type Customer = CustomerIndividual | CustomerBusiness;

export interface CustomerList {
  customers: Customer[];
  /** Zero-based page number. */
  page: number;
  size: number;
  total: number;
}

export interface CustomerIndividualRequest {
  customerType: 'INDIVIDUAL';
  firstName: string;
  lastName: string;
  dateOfBirth: string | null;
}

export interface CustomerBusinessRequest {
  customerType: 'BUSINESS';
  legalName: string;
  dbaName: string | null;
  taxId: string | null;
}

export type CustomerRequest = CustomerIndividualRequest | CustomerBusinessRequest;

export interface CustomerQuery {
  type?: CustomerType;
  search?: string;
  /** Zero-based page number. */
  page: number;
  size: number;
}

export const CUSTOMER_TYPE_LABELS: Record<CustomerType, string> = {
  INDIVIDUAL: 'Individual',
  BUSINESS: 'Business',
};
