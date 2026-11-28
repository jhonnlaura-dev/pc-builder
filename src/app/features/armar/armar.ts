import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { CompatibilidadService } from '../../core/services/compatibilidad';
import { CarritoService } from '../../core/services/carrito';
import { Componente } from '../../models/componente.model';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { ComponenteCard } from '../../shared/components/componente-card/componente-card';

@Component({
  selector: 'app-armar',
  standalone: true,
  imports: [CurrencyPipe, TitleCasePipe, ComponenteCard],
  templateUrl: './armar.html',
  styleUrl: './armar.scss'
})
export class Armar implements OnInit {
  private dbService = inject(DatabaseService);
  private compatService = inject(CompatibilidadService);
  private router = inject(Router);
  public carritoService = inject(CarritoService);

  todosLosComponentes = signal<Componente[]>([]);
  buildActual = this.carritoService.build; 
  
  categoriaActiva = signal<string>('CPU');
  mensajeError = signal<string>('');

  categoriasBuild = ['CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete'];

  componentesDisponibles = computed(() => {
    return this.todosLosComponentes().filter(c => c.categoria === this.categoriaActiva());
  });

  totalBuild = computed(() => this.carritoService.totalPrecio());

  async ngOnInit() {
    this.todosLosComponentes.set(await this.dbService.getComponentes());
  }

  onAgregar(event: { comp: Componente, cantidad: number }) {
    this.mensajeError.set('');
    const comp = event.comp;
    
    // Extraemos los componentes actuales del carrito para validar
    const componentesEnCarrito = this.buildActual().map(item => item.componente);

    if (comp.stock <= 0) {
      this.mensajeError.set(`No hay stock de ${comp.nombre}`);
      return;
    }

    // Validar compatibilidad
    const result = this.compatService.esCompatible(comp, componentesEnCarrito);
    if (!result.valido) {
      this.mensajeError.set(result.mensaje);
      return;
    }

    this.carritoService.agregar(comp, event.cantidad);
  }

  onQuitar(index: number) {
    this.carritoService.quitar(index);
  }

  estaEnCarrito(comp: Componente): boolean {
    return this.buildActual().some(item => item.componente.id === comp.id);
  }

  irARegistro() {
    this.router.navigate(['/registro']);
  }
}