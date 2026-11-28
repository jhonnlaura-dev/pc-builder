import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { DatabaseService } from '../../core/services/database.service';
import { CompatibilidadService } from '../../core/services/compatibilidad';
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

  todosLosComponentes = signal<Componente[]>([]);
  buildActual = signal<Componente[]>([]);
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

    this.buildActual.update(b => [...b, comp]);
  }

  onQuitar(comp: Componente, index: number) {
    this.buildActual.update(b => b.filter((c, i) => i !== index));
  }
}