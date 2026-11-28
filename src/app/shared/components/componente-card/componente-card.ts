import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CurrencyPipe, TitleCasePipe } from '@angular/common';
import { Componente } from '../../../models/componente.model';

@Component({
  selector: 'app-componente-card',
  standalone: true,
  imports: [CurrencyPipe, TitleCasePipe],
  templateUrl: './componente-card.html',
  styleUrl: './componente-card.scss'
})
export class ComponenteCard {
  // INPUT: Recibe la información del padre
  @Input({ required: true }) componente!: Componente;
  
  // INPUT opcional: Para saber si ya está en el carrito/armado
  @Input() isSelected: boolean = false;

  // OUTPUT: Comunica la acción al padre
  @Output() seleccionar = new EventEmitter<Componente>();
  @Output() agregar = new EventEmitter<Componente>();

  onSeleccionar() {
    this.seleccionar.emit(this.componente);
  }

  onAgregar(event: Event) {
    event.stopPropagation(); // Evita que se dispare el seleccionar
    this.agregar.emit(this.componente);
  }
}