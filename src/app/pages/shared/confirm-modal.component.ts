import { Component, inject, Input } from '@angular/core';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

/** A yes/no confirmation. Closes when confirmed and dismisses when cancelled. */
@Component({
  selector: 'app-confirm-modal',
  template: `
    <div class="modal-header">
      <h2 class="modal-title h5">{{ title }}</h2>
      <button type="button" class="btn-close" aria-label="Close" (click)="modal.dismiss()"></button>
    </div>
    <div class="modal-body">
      <p class="mb-0">{{ message }}</p>
    </div>
    <div class="modal-footer">
      <button type="button" class="btn btn-outline-secondary" (click)="modal.dismiss()">
        Cancel
      </button>
      <button type="button" class="btn btn-danger" (click)="modal.close(true)">
        {{ confirmLabel }}
      </button>
    </div>
  `,
})
export class ConfirmModalComponent {
  protected readonly modal = inject(NgbActiveModal);
  @Input() title = 'Are you sure?';
  @Input() message = '';
  @Input() confirmLabel = 'Confirm';
}
