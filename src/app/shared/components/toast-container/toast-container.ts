import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast';
import { NgClass } from '@angular/common';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [NgClass],
  template: `
    <div class="toast-container position-fixed bottom-0 end-0 p-3" style="z-index: 1055;">
      @for (toast of toastService.toasts(); track $index) {
        <div class="toast show align-items-center border-0 animate-fade-in-up mb-2" 
             [ngClass]="{
               'text-bg-success': toast.type === 'success',
               'text-bg-danger': toast.type === 'danger',
               'text-bg-info': toast.type === 'info',
               'text-bg-warning': toast.type === 'warning'
             }" role="alert">
          <div class="d-flex">
            <div class="toast-body fw-bold fs-6">
              <i class="bi" 
                 [ngClass]="{
                   'bi-check-circle-fill': toast.type === 'success',
                   'bi-exclamation-triangle-fill': toast.type === 'danger' || toast.type === 'warning',
                   'bi-info-circle-fill': toast.type === 'info'
                 }"></i>
              {{ toast.message }}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" (click)="toastService.toasts.set([])"></button>
          </div>
        </div>
      }
    </div>
  `
})
export class ToastContainer {
  public toastService = inject(ToastService);
}