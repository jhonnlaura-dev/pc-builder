import { Injectable, signal } from '@angular/core';

export interface Toast {
  message: string;
  type: 'success' | 'danger' | 'info' | 'warning';
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  toasts = signal<Toast[]>([]);

  show(message: string, type: 'success' | 'danger' | 'info' | 'warning' = 'success') {
    const id = Date.now();
    const newToast = { message, type };
    
    this.toasts.update(t => [...t, newToast]);

    // Desaparece en 2.5 segundos
    setTimeout(() => {
      this.toasts.update(t => t.filter(toast => toast !== newToast));
    }, 2500);
  }
}