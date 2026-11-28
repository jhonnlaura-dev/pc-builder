import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Componente } from '../../../models/componente.model';

@Component({
  selector: 'app-componente-card',
  standalone: true,
  imports: [CurrencyPipe, TitleCasePipe, FormsModule],
  templateUrl: './componente-card.html',
  styleUrl: './componente-card.scss'
})
export class ComponenteCard {
  @Input({ required: true }) componente!: Componente;
  @Input() enCarrito: boolean = false; // Cambiamos isSelected por enCarrito
  @Input() showQuantity: boolean = false; 

  @Output() seleccionar = new EventEmitter<Componente>();
  @Output() agregar = new EventEmitter<{ comp: Componente, cantidad: number }>();

  cantidadSeleccionada: number = 1;

  onSeleccionar() {
    this.seleccionar.emit(this.componente);
  }

  onAgregar(event: Event) {
    event.stopPropagation();
    if (this.componente.stock <= 0) return;

    // Validar que la cantidad no exceda el stock
    if (this.cantidadSeleccionada > this.componente.stock) {
      this.cantidadSeleccionada = this.componente.stock;
    }

    this.agregar.emit({ comp: this.componente, cantidad: this.cantidadSeleccionada });
    this.cantidadSeleccionada = 1; 
  }
}