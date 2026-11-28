import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { CompatibilidadService } from '../../core/services/compatibilidad';
import { Componente } from '../../models/componente.model';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-armar',
  standalone: true,
  imports: [FormsModule, CurrencyPipe, TitleCasePipe],
  templateUrl: './armar.html',
  styleUrl: './armar.scss'
})
export class Armar implements OnInit {
  private dbService = inject(DatabaseService);
  private compatService = inject(CompatibilidadService);

  // Estado
  todosLosComponentes = signal<Componente[]>([]);
  buildActual = signal<Componente[]>([]); // Aquí se guardan las piezas elegidas
  categoriaActiva = signal<string>('CPU'); // Qué categoría estamos viendo en el menú
  mensajeError = signal<string>(''); // Para mostrar incompatibilidad

  // Categorías para el menú lateral (solo piezas internas para armar PC)
  categoriasBuild = ['CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete'];

  // Computed: Filtra los componentes de la categoría seleccionada
  componentesDisponibles = computed(() => {
    return this.todosLosComponentes().filter(c => c.categoria === this.categoriaActiva());
  });

  // Computed: Total actual
  totalBuild = computed(() => {
    return this.buildActual().reduce((acc, c) => acc + c.precioBs, 0);
  });

  async ngOnInit() {
    this.todosLosComponentes.set(await this.dbService.getComponentes());
  }

  // Agregar una pieza a la build
  onAgregar(comp: Componente) {
    this.mensajeError.set('');
    const build = this.buildActual();

    // Validar stock
    if (comp.stock <= 0) {
      this.mensajeError.set(`No hay stock de ${comp.nombre}`);
      return;
    }

    // Validar compatibilidad
    const result = this.compatService.esCompatible(comp, build);
    if (!result.valido) {
      this.mensajeError.set(result.mensaje);
      return;
    }

    // Si es compatible, agregar
    this.buildActual.update(b => [...b, comp]);
  }

  // Quitar una pieza
  onQuitar(comp: Componente, index: number) {
    this.buildActual.update(b => b.filter((c, i) => i !== index));
  }
}