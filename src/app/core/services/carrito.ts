import { Injectable, signal, computed } from '@angular/core';
import { Componente } from '../../models/componente.model';

export interface CartItem {
  componente: Componente;
  cantidad: number;
}

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  build = signal<CartItem[]>([]);

  // Computed para el total de items y precio
  totalItems = computed(() => this.build().reduce((acc, item) => acc + item.cantidad, 0));
  totalPrecio = computed(() => this.build().reduce((acc, item) => acc + (item.componente.precioBs * item.cantidad), 0));

  agregar(comp: Componente, cantidad: number = 1) {
    this.build.update(b => {
      const existing = b.find(item => item.componente.id === comp.id);
      if (existing) {
        // Si ya existe, sumamos la cantidad
        existing.cantidad += cantidad;
        return [...b];
      }
      return [...b, { componente: comp, cantidad }];
    });
  }

  quitar(index: number) {
    this.build.update(b => b.filter((_, i) => i !== index));
  }

  limpiar() {
    this.build.set([]);
  }
}