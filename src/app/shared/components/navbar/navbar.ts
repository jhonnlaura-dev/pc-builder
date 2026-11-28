import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TitleCasePipe } from '@angular/common'; // <-- IMPORTANTE
import { DatabaseService } from '../../../core/services/database.service';
import { SesionService } from '../../../core/services/sesion';
import { Usuario } from '../../../models/usuario.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, FormsModule, TitleCasePipe], // <-- AGREGADO AQUÍ
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class Navbar implements OnInit {
  private dbService = inject(DatabaseService);
  public sesion = inject(SesionService); 

  usuarios = signal<Usuario[]>([]);
  usuarioSeleccionadoId = signal<number>(1);

  async ngOnInit() {
    this.usuarios.set(await this.dbService.getUsuarios());
  }

  cambiarRol(event: any) {
    const id = Number(event.target.value);
    const user = this.usuarios().find(u => u.id === id);
    if (user) this.sesion.cambiarUsuario(user);
  }
}