import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { CompatibilidadService } from '../../core/services/compatibilidad';
import { CarritoService } from '../../core/services/carrito'; // NUEVO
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
  public carritoService = inject(CarritoService); // Lo hacemos público para el HTML

  todosLosComponentes = signal<Componente[]>([]);
  // Usamos el Signal del servicio directamente
  buildActual = this.carritoService.build; 
  
  categoriaActiva = signal<string>('CPU');
  mensajeError = signal<string>('');

  categoriasBuild = ['CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete'];

  componentesDisponibles = computed(() => {
    return this.todosLosComponentes().filter(c => c.categoria === this.categoriaActiva());
  });

  totalBuild = computed(() => {
    return this.buildActual().reduce((acc, c) => acc + c.precioBs, 0);
  });

  async ngOnInit() {
    this.todosLosComponentes.set(await this.dbService.getComponentes());
    // Ya no limpiamos el carrito al iniciar, se mantiene si el usuario va y viene
  }

  onAgregar(comp: Componente) {
    this.mensajeError.set('');
    const build = this.buildActual();

    if (comp.stock <= 0) {
      this.mensajeError.set(`No hay stock de ${comp.nombre}`);
      return;
    }

    const result = this.compatService.esCompatible(comp, build);
    if (!result.valido) {
      this.mensajeError.set(result.mensaje);
      return;
    }

    this.carritoService.agregar(comp);
  }

  onQuitar(index: number) {
    this.carritoService.quitar(index);
  }

  irARegistro() {
    // Ya no pasamos datos por URL, el servicio los tiene guardados
    this.router.navigate(['/registro']);
  }
}