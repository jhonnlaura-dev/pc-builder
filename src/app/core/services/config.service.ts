import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  // Usamos un Signal para que la UI reaccione si la tasa cambia
  public tasaUsd = signal<number>(6.96);

  actualizarTasa(nuevaTasa: number) {
    this.tasaUsd.set(nuevaTasa);
  }
}