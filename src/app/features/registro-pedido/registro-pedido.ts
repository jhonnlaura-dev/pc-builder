import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { CarritoService } from '../../core/services/carrito';
import { Cliente, Pedido, MetodoPago } from '../../models/pedido.model';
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

  build = this.carritoService.build;
  pedidoForm!: FormGroup;
  enviando = signal<boolean>(false);
  sugerenciasClientes = signal<Cliente[]>([]);
  
  // BANDERA: Para bloquear la búsqueda cuando autocompletamos
  private autocompletando = false;

  ngOnInit() {
    if (this.build().length === 0) {
      this.router.navigate(['/catalogo']);
      return;
    }

    this.pedidoForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', [Validators.required, Validators.pattern('^[0-9]{7,8}$')]], 
      ci: ['', [Validators.required]],
      email: ['', [Validators.email]], 
      metodoPago: ['QR', [Validators.required]]
    });

    this.pedidoForm.get('nombre')?.valueChanges.subscribe(val => this.buscarClientes(val));
    this.pedidoForm.get('ci')?.valueChanges.subscribe(val => this.buscarClientes(val));
  }

  async buscarClientes(query: string) {
    // Si estamos autocompletando desde una sugerencia, no hacemos nada
    if (this.autocompletando) return;

    if (query.length < 2) {
      this.sugerenciasClientes.set([]);
      return;
    }
    const clientes = await this.dbService.buscarClientes(query);
    this.sugerenciasClientes.set(clientes);
  }

  seleccionarCliente(c: Cliente) {
    this.autocompletando = true; // Bloqueamos el buscador
    this.sugerenciasClientes.set([]); // Cerramos el dropdown

    // Llenamos los datos
    this.pedidoForm.patchValue({
      nombre: c.nombre,
      telefono: c.telefono,
      ci: c.ci,
      email: c.email
    });

    // Desbloqueamos en el siguiente ciclo (cuando Angular ya procesó los cambios)
    setTimeout(() => {
      this.autocompletando = false;
      (document.activeElement as HTMLElement)?.blur();
    }, 100);
  }

  get total() {
    return this.carritoService.totalPrecio();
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
      items: this.build().map(item => ({
        componenteId: item.componente.id!,
        nombre: item.componente.nombre,
        precioUnitarioBs: item.componente.precioBs,
        cantidad: item.cantidad,
        categoria: item.componente.categoria
      })),
      totalBs: this.total,
      metodoPago: formValue.metodoPago as MetodoPago,
      tasaUsdAplicada: 6.96
    };

    const pedidoId = await this.dbService.addPedido(nuevoPedido);

    const todosLosComps = await this.dbService.getComponentes();
    for (const item of this.build()) {
      const comp = todosLosComps.find(c => c.id === item.componente.id);
      if (comp) {
        comp.stock -= item.cantidad;
        await this.dbService.updateComponente(comp);
      }
    }

    this.carritoService.limpiar();
    this.router.navigate(['/pedidos', pedidoId]);
  }
}