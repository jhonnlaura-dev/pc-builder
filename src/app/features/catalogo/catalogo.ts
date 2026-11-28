import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatabaseService } from '../../core/services/database.service';
import { Componente } from '../../models/componente.model';
import { ComponenteCard } from '../../shared/components/componente-card/componente-card';
import { TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [FormsModule, ComponenteCard, TitleCasePipe],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss'
})
export class Catalogo implements OnInit {
  private dbService = inject(DatabaseService);

  // Signals para el estado
  componentes = signal<Componente[]>([]);
  textoBusqueda = signal<string>('');
  categoriaSeleccionada = signal<string>('Todas');

  // Lista de categorías para el filtro (basada en el modelo)
  categorias = ['Todas', 'CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete', 'Monitor', 'Teclado', 'Mouse', 'Audifonos'];

  // COMPUTED: Aquí se combinan la búsqueda y el filtro (Requisito del examen)
  componentesFiltrados = computed(() => {
    const texto = this.textoBusqueda().toLowerCase().trim();
    const cat = this.categoriaSeleccionada();

    return this.componentes().filter(c => {
      const coincideTexto = c.nombre.toLowerCase().includes(texto) || c.marca.toLowerCase().includes(texto);
      const coincideCategoria = cat === 'Todas' || c.categoria === cat;
      
      return coincideTexto && coincideCategoria;
    });
  });

  async ngOnInit() {
    this.componentes.set(await this.dbService.getComponentes());
  }

  // Acción que viene del hijo (@Output)
  onAgregarComponente(comp: Componente) {
    console.log('Componente seleccionado desde la tarjeta:', comp);
    // Aquí luego lo conectaremos con la pantalla de armado o carrito.
    alert(`Agregaste ${comp.nombre} al carrito (simulado)`);
  }
}