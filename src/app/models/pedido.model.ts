export type EstadoPedido = 'PENDIENTE' | 'PAGADO' | 'CANCELADO';
export type MetodoPago = 'QR' | 'CONTADO' | 'TRANSFERENCIA';

export interface ItemPedido {
  componenteId: number;
  nombre: string;
  precioUnitarioBs: number;
  cantidad: number;
  categoria: string;
}

export interface Cliente {
  nombre: string;
  telefono: string;
  email: string;
  ci: string;
}

export interface Pedido {
  id?: number;
  fecha: string; // ISO string
  estado: EstadoPedido;
  cliente: Cliente;
  items: ItemPedido[];
  totalBs: number;
  metodoPago: MetodoPago;
  tasaUsdAplicada: number; // Guardamos la tasa del momento del pedido
}