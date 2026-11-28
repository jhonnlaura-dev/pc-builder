import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { CarritoService } from '../../core/services/carrito';
import { ToastService } from '../../core/services/toast'; // <-- NUEVO
import { Componente } from '../../models/componente.model';
import { ComponenteCard } from '../../shared/components/componente-card/componente-card';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [FormsModule, ComponenteCard, TitleCasePipe, RouterLink, CurrencyPipe],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.scss'
})
export class Catalogo implements OnInit {
  private dbService = inject(DatabaseService);
  public carrito = inject(CarritoService);
  private router = inject(Router);
  private toast = inject(ToastService); // <-- NUEVO

  componentes = signal<Componente[]>([]);
  textoBusqueda = signal<string>('');
  categoriaSeleccionada = signal<string>('Todas');

  categorias = ['Todas', 'CPU', 'Motherboard', 'RAM', 'GPU', 'Almacenamiento', 'PSU', 'Cooler', 'Gabinete', 'Monitor', 'Teclado', 'Mouse', 'Audifonos'];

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

  estaEnCarrito(comp: Componente): boolean {
    return this.carrito.build().some(item => item.componente.id === comp.id);
  }

  onAgregarComponente(event: { comp: Componente, cantidad: number }) {
    this.carrito.agregar(event.comp, event.cantidad);
    // Aviso premium al agregar
    this.toast.show(`Agregado: ${event.comp.nombre} (x${event.cantidad})`, 'success');
  }

  irAPagar() {
    this.router.navigate(['/registro']);
  }
}