import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DatabaseService } from './core/services/database.service';
import { Componente } from './models/componente.model';
import { Usuario } from './models/usuario.model';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private dbService = inject(DatabaseService);
  
  private componentesSeed: Componente[] = [
    { nombre: 'Ryzen 5 5600', marca: 'AMD', categoria: 'CPU', grupo: 'interno', precioBs: 1200, stock: 10, imagen: 'https://m.media-amazon.com/images/I/61v6G0f2S+L._AC_SL1500_.jpg', specs: { socket: 'AM4', tdp: 65 } },
    { nombre: 'Core i5-12400F', marca: 'Intel', categoria: 'CPU', grupo: 'interno', precioBs: 1100, stock: 8, imagen: 'https://m.media-amazon.com/images/I/51w5L-X2lSL._AC_SL1200_.jpg', specs: { socket: 'LGA1700', tdp: 65 } },
    { nombre: 'B550M DS3H', marca: 'Gigabyte', categoria: 'Motherboard', grupo: 'interno', precioBs: 800, stock: 5, imagen: 'https://m.media-amazon.com/images/I/71Q4nHk6vXL._AC_SL1500_.jpg', specs: { socket: 'AM4', tipoRam: 'DDR4', formato: 'mATX' } },
    { nombre: 'RTX 3060 12GB', marca: 'NVIDIA', categoria: 'GPU', grupo: 'interno', precioBs: 2500, stock: 3, imagen: 'https://m.media-amazon.com/images/I/71x5D5qS8OL._AC_SL1500_.jpg', specs: { consumoEstimado: 170 } }
  ];

  private usuariosSeed: Usuario[] = [
    { nombre: 'Administrador', rol: 'admin' },
    { nombre: 'Vendedor 1', rol: 'vendedor' },
    { nombre: 'Vendedor 2', rol: 'vendedor' }
  ];

  async ngOnInit() {
    // Seed de Componentes
    const compsActuales = await this.dbService.getComponentes();
    if (compsActuales.length === 0) {
      for (const comp of this.componentesSeed) {
        await this.dbService.addComponente(comp);
      }
    }

    // Seed de Usuarios
    const usersActuales = await this.dbService.getUsuarios();
    if (usersActuales.length === 0) {
      for (const user of this.usuariosSeed) {
        await this.dbService.addUsuario(user);
      }
    }
  }
}