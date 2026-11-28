import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Componente } from '../../../models/componente.model';
import { UsdEstimatePipe } from '../../pipes/usd-estimate-pipe';
import { StockBajoDirective } from '../../directives/stock-bajo';
import { CarritoService } from '../../../core/services/carrito'; // <-- IMPORTAMOS EL CARRITO

@Component({
  selector: 'app-componente-card',
  standalone: true,
  imports: [CurrencyPipe, TitleCasePipe, FormsModule, UsdEstimatePipe, StockBajoDirective],
  templateUrl: './componente-card.html',
  styleUrl: './componente-card.scss'
})
export class ComponenteCard {
  @Input({ required: true }) componente!: Componente;
  @Input() enCarrito: boolean = false;
  @Input() showQuantity: boolean = false; 

  @Output() seleccionar = new EventEmitter<Componente>();
  @Output() agregar = new EventEmitter<{ comp: Componente, cantidad: number }>();

  private carritoService = inject(CarritoService); // <-- INYECTAMOS EL SERVICIO
  cantidadSeleccionada: number = 1;

  // NUEVO MÉTODO: Calcula el stock real restando lo que hay en el carrito
  get stockDisponible(): number {
    const enCarrito = this.carritoService.build().find(item => item.componente.id === this.componente.id);
    const cantidadEnCarrito = enCarrito ? enCarrito.cantidad : 0;
    return this.componente.stock - cantidadEnCarrito;
  }

  onSeleccionar() {
    this.seleccionar.emit(this.componente);
  }

  onAgregar(event: Event) {
    event.stopPropagation();
    if (this.stockDisponible <= 0) return;

    if (this.cantidadSeleccionada > this.stockDisponible) {
      this.cantidadSeleccionada = this.stockDisponible;
    }

    this.agregar.emit({ comp: this.componente, cantidad: this.cantidadSeleccionada });
    this.cantidadSeleccionada = 1; 
  }
}