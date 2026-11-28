import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { Componente } from '../../models/componente.model';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-admin-productos',
  standalone: true,
  imports: [FormsModule, CurrencyPipe],
  templateUrl: './admin-productos.html',
  styleUrl: './admin-productos.scss'
})
export class AdminProductos implements OnInit {
  private dbService = inject(DatabaseService);

  componentes = signal<Componente[]>([]);
  mostrarFormulario = signal<boolean>(false);
  
  nuevoComponente = signal<Partial<Componente>>({
    nombre: '', marca: '', categoria: 'CPU', grupo: 'interno', precioBs: 0, stock: 0, imagen: '', specs: {}
  });

  categorias = ['CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete', 'Monitor', 'Teclado', 'Mouse', 'Audifonos'];

  async ngOnInit() {
    await this.cargarComponentes();
  }

  async cargarComponentes() {
    this.componentes.set(await this.dbService.getComponentes());
  }

  toggleFormulario() {
    this.mostrarFormulario.update(v => !v);
  }

  async guardar() {
    const comp = this.nuevoComponente();
    if (!comp.nombre || comp.precioBs === undefined || comp.stock === undefined) return;

    const specs: any = {};
    if (comp.categoria === 'CPU') specs.socket = 'AM4';
    if (comp.categoria === 'Motherboard') { specs.socket = 'AM4'; specs.tipoRam = 'DDR4'; specs.formato = 'mATX'; }
    if (comp.categoria === 'RAM') specs.tipoRam = 'DDR4';
    
    const nuevo: Componente = {
      nombre: comp.nombre!,
      marca: comp.marca!,
      categoria: comp.categoria as any,
      grupo: ['Monitor', 'Teclado', 'Mouse', 'Audifonos'].includes(comp.categoria!) ? 'externo' : 'interno',
      precioBs: Number(comp.precioBs),
      stock: Number(comp.stock),
      imagen: comp.imagen || '',
      specs: specs
    };

    await this.dbService.addComponente(nuevo);
    await this.cargarComponentes();
    this.toggleFormulario();
    this.nuevoComponente.set({ nombre: '', marca: '', categoria: 'CPU', grupo: 'interno', precioBs: 0, stock: 0, imagen: '', specs: {} });
  }

  async sumarStock(comp: Componente, cantidad: number) {
    comp.stock += cantidad;
    await this.dbService.updateComponente(comp);
    await this.cargarComponentes();
  }

  async borrar(comp: Componente) {
    if(confirm(`¿Seguro que quieres eliminar ${comp.nombre}?`)) {
      await this.dbService.deleteComponente(comp.id!); 
      await this.cargarComponentes();
    }
  }
}