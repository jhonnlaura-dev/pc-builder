import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { CarritoService } from '../../core/services/carrito';
import { Componente } from '../../models/componente.model';
import { Pedido, MetodoPago } from '../../models/pedido.model';
import { CurrencyPipe } from '@angular/common';

@Component({
  selector: 'app-registro-pedido',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './registro-pedido.html',
  styleUrl: './registro-pedido.scss'
})
export class RegistroPedido implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private dbService = inject(DatabaseService);
  public carritoService = inject(CarritoService);

  build: Componente[] = [];
  pedidoForm!: FormGroup;
  enviando = signal<boolean>(false);

  ngOnInit() {
    // Ahora leemos del servicio en lugar del state del router
    this.build = this.carritoService.build();
    
    if (this.build.length === 0) {
      this.router.navigate(['/armar']);
      return;
    }

    this.pedidoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{7,8}$')]], 
      ci: ['', [Validators.required]],
      email: ['', [Validators.email]], 
      metodoPago: ['QR', [Validators.required]]
    });
  }

  get total() {
    return this.build.reduce((acc, c) => acc + c.precioBs, 0);
  }

  async confirmarPedido() {
    if (this.pedidoForm.invalid) {
      this.pedidoForm.markAllAsTouched();
      return;
    }

    this.enviando.set(true);
    const formValue = this.pedidoForm.value;

    const nuevoPedido: Pedido = {
      fecha: new Date().toISOString(),
      estado: 'PENDIENTE',
      cliente: {
        nombre: formValue.nombre,
        telefono: formValue.telefono,
        ci: formValue.ci,
        email: formValue.email || ''
      },
      items: this.build.map(c => ({
        componenteId: c.id!,
        nombre: c.nombre,
        precioUnitarioBs: c.precioBs,
        cantidad: 1,
        categoria: c.categoria
      })),
      totalBs: this.total,
      metodoPago: formValue.metodoPago as MetodoPago,
      tasaUsdAplicada: 6.96
    };

    const pedidoId = await this.dbService.addPedido(nuevoPedido);

    // DESCONTAR STOCK
    const todosLosComps = await this.dbService.getComponentes();
    for (const item of this.build) {
      const comp = todosLosComps.find(c => c.id === item.id);
      if (comp) {
        comp.stock -= 1;
        await this.dbService.updateComponente(comp);
      }
    }

    // Limpiamos el carrito después de comprar
    this.carritoService.limpiar();

    this.router.navigate(['/pedidos', pedidoId]);
  }
}