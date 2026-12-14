import { Injectable, signal } from '@angular/core';

export interface Toast {
  toastId: number;
  message: string;
  kind: 'success' | 'danger';
}

/** Short confirmation messages shown in the corner after saves and deletes. */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 1;
  readonly toasts = signal<Toast[]>([]);

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'danger');
  }

  dismiss(toastId: number): void {
    this.toasts.update((toasts) => toasts.filter((t) => t.toastId !== toastId));
  }

  private show(message: string, kind: Toast['kind']): void {
    this.toasts.update((toasts) => [...toasts, { toastId: this.nextId++, message, kind }]);
  }
}
