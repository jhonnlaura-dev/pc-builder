import { Component, OnInit, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { DatabaseService } from './core/services/database.service';
import { Componente } from './models/componente.model';
import { Navbar } from './shared/components/navbar/navbar';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, Navbar], // <-- Agregamos Navbar aquí
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private dbService = inject(DatabaseService);
  
  private componentesSeed: Componente[] = [
    { nombre: 'Ryzen 5 5600', marca: 'AMD', categoria: 'CPU', grupo: 'interno', precioBs: 1200, stock: 10, imagen: '', specs: { socket: 'AM4', tdp: 65 } },
    { nombre: 'Core i5-12400F', marca: 'Intel', categoria: 'CPU', grupo: 'interno', precioBs: 1100, stock: 8, imagen: '', specs: { socket: 'LGA1700', tdp: 65 } },
    { nombre: 'B550M DS3H', marca: 'Gigabyte', categoria: 'Motherboard', grupo: 'interno', precioBs: 800, stock: 5, imagen: '', specs: { socket: 'AM4', tipoRam: 'DDR4', formato: 'mATX' } },
    { nombre: 'B660M PRO', marca: 'MSI', categoria: 'Motherboard', grupo: 'interno', precioBs: 900, stock: 5, imagen: '', specs: { socket: 'LGA1700', tipoRam: 'DDR4', formato: 'mATX' } },
    { nombre: 'Vengeance LPX 8GB', marca: 'Corsair', categoria: 'RAM', grupo: 'interno', precioBs: 300, stock: 20, imagen: '', specs: { tipoRam: 'DDR4' } },
    { nombre: 'Fury Beast 16GB', marca: 'Kingston', categoria: 'RAM', grupo: 'interno', precioBs: 550, stock: 15, imagen: '', specs: { tipoRam: 'DDR4' } },
    { nombre: 'RTX 3060 12GB', marca: 'NVIDIA', categoria: 'GPU', grupo: 'interno', precioBs: 2500, stock: 3, imagen: '', specs: { consumoEstimado: 170 } },
    { nombre: 'SSD 480GB SATA', marca: 'Kingston', categoria: 'Almacenamiento', grupo: 'interno', precioBs: 350, stock: 12, imagen: '', specs: {} },
    { nombre: 'Fuente 650W 80+ Bronze', marca: 'EVGA', categoria: 'PSU', grupo: 'interno', precioBs: 600, stock: 6, imagen: '', specs: { potenciaW: 650 } },
    { nombre: 'Gabinete ATX Mid Tower', marca: 'Nzxt', categoria: 'Gabinete', grupo: 'interno', precioBs: 700, stock: 4, imagen: '', specs: { formato: 'ATX' } },
    { nombre: 'Monitor 24" 144Hz', marca: 'LG', categoria: 'Monitor', grupo: 'externo', precioBs: 1500, stock: 7, imagen: '', specs: {} },
    { nombre: 'Teclado Mecánico', marca: 'Redragon', categoria: 'Teclado', grupo: 'externo', precioBs: 250, stock: 15, imagen: '', specs: {} }
  ];

  async ngOnInit() {
    const compsActuales = await this.dbService.getComponentes();
    
    if (compsActuales.length === 0) {
      console.log('Base de datos vacía. Insertando datos iniciales...');
      for (const comp of this.componentesSeed) {
        await this.dbService.addComponente(comp);
      }
      console.log('Datos iniciales insertados con éxito.');
    } else {
      console.log('La base de datos ya tiene datos. Seed omitido.');
    }
  }
}