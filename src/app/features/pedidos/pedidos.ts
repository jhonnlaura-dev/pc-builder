import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatabaseService } from '../../core/services/database.service';
import { Pedido } from '../../models/pedido.model';
// Importamos NgClass y quitamos TitleCasePipe que no se usaba
import { CurrencyPipe, DatePipe, NgClass } from '@angular/common'; 
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-pedidos',
  standalone: true,
  // Agregamos NgClass a los imports
  imports: [RouterLink, CurrencyPipe, DatePipe, FormsModule, NgClass], 
  templateUrl: './pedidos.html',
  styleUrl: './pedidos.scss'
})
export class Pedidos implements OnInit {
  private dbService = inject(DatabaseService);

  pedidos = signal<Pedido[]>([]);
  filtroEstado = signal<string>('TODOS');

  pedidosFiltrados = computed(() => {
    const estado = this.filtroEstado();
    if (estado === 'TODOS') return this.pedidos();
    return this.pedidos().filter(p => p.estado === estado);
  });

  async ngOnInit() {
    await this.cargarPedidos();
  }

  async cargarPedidos() {
    const pedidosDb = await this.dbService.getPedidos();
    this.pedidos.set(pedidosDb.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime()));
  }
}