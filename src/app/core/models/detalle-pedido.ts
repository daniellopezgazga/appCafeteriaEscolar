import type { Producto } from './producto';

export interface DetallePedido {
  id: number;
  pedido_id: number;
  producto_id: number;
  producto?: Producto;
  /** 1-99 */
  cantidad: number;
  /** precio del producto al crear el pedido; llega como texto, por ejemplo "35.00" */
  precio_unitario: string;
  /** cantidad × precio_unitario, calculado por el servidor; llega como número */
  subtotal: number;
  /** máximo 255 caracteres; null si no hay */
  observaciones: string | null;
}
