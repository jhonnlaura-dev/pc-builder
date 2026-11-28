import { Injectable, signal } from '@angular/core';
import { Componente } from '../../models/componente.model';

@Injectable({
  providedIn: 'root'
})
export class CarritoService {
  // Signal que guarda los componentes seleccionados para armar la PC
  build = signal<Componente[]>([]);

  agregar(comp: Componente) {
    this.build.update(b => [...b, comp]);
  }

  quitar(index: number) {
    this.build.update(b => b.filter((_, i) => i !== index));
  }

  limpiar() {
    this.build.set([]);
  }
}