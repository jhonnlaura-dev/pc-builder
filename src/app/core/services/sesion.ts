import { Injectable, signal } from '@angular/core';
import { Usuario } from '../../models/usuario.model';

@Injectable({ providedIn: 'root' })
export class SesionService {
  // Usuario simulado por defecto (Admin)
  usuarioActual = signal<Usuario>({ nombre: 'Administrador', rol: 'admin' });

  cambiarUsuario(user: Usuario) {
    this.usuarioActual.set(user);
  }

  esAdmin(): boolean {
    return this.usuarioActual().rol === 'admin';
  }
}