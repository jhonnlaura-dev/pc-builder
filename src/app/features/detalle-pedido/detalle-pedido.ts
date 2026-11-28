import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { Pedido } from '../../models/pedido.model';
// Importamos NgClass y LowerCasePipe
import { CurrencyPipe, DatePipe, NgClass, LowerCasePipe } from '@angular/common';

@Component({
  selector: 'app-detalle-pedido',
  standalone: true,
  // Los agregamos a los imports
  imports: [CurrencyPipe, DatePipe, RouterLink, NgClass, LowerCasePipe],
  templateUrl: './detalle-pedido.html',
  styleUrl: './detalle-pedido.scss'
})
export class DetallePedido implements OnInit {
  private route = inject(ActivatedRoute);
  private dbService = inject(DatabaseService);

  pedido = signal<Pedido | null>(null);
  noEncontrado = signal<boolean>(false);
  procesando = signal<boolean>(false);

  async ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      const id = Number(idParam);
      const pedidoDb = await this.dbService.getPedidoPorId(id);
      if (pedidoDb) {
        this.pedido.set(pedidoDb);
      } else {
        this.noEncontrado.set(true);
      }
    }
  }

  async cambiarEstado(nuevoEstado: 'PAGADO' | 'CANCELADO') {
    const p = this.pedido();
    if (!p) return;
    this.procesando.set(true);

    p.estado = nuevoEstado;
    
    if (nuevoEstado === 'CANCELADO') {
      const todosLosComps = await this.dbService.getComponentes();
      for (const item of p.items) {
        const comp = todosLosComps.find(c => c.id === item.componenteId);
        if (comp) {
          comp.stock += item.cantidad;
          await this.dbService.updateComponente(comp);
        }
      }
    }

    await this.dbService.updatePedido(p);
    this.procesando.set(false);
  }
}