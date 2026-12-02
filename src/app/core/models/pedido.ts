import type { Cliente } from './cliente';
import type { DetallePedido } from './detalle-pedido';

export type EstadoPedido = 'pendiente' | 'entregado';

export interface Pedido {
  id: number;
  cliente_id: number;
  cliente?: Cliente;
  /** YYYY-MM-DD */
  fecha: string;
  estado: EstadoPedido;
  detalles?: DetallePedido[];
  /** suma de los subtotales, calculada por el servidor; llega como número */
  total: number;
  created_at: string;
  updated_at: string;
}

/** Un producto dentro del pedido que se envía al crear. */
export interface ProductoPedidoPayload {
  /** id de un producto disponible; no se puede repetir en el mismo pedido */
  producto_id: number;
  /** 1-99 */
  cantidad: number;
  /** máximo 255 caracteres */
  observaciones?: string | null;
}

export interface PedidoPayload {
  cliente_id: number;
  /** YYYY-MM-DD */
  fecha: string;
  /** al menos uno */
  productos: ProductoPedidoPayload[];
}

/** Edición: solo cliente y fecha; los productos no se pueden cambiar. 409 si ya fue entregado. */
export interface PedidoUpdatePayload {
  cliente_id?: number;
  /** YYYY-MM-DD */
  fecha?: string;
}

/** Entrega (POST /pedido/{id}/entrega). 409 si ya fue entregado. */
export interface EntregaPayload {
  /** máximo 255 caracteres */
  observaciones?: string | null;
}
