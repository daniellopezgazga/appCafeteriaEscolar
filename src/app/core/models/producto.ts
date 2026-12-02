export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  /** decimal con 2 cifras; llega como texto, por ejemplo "20.00" */
  precio: string;
  disponible: boolean;
  created_at: string;
  updated_at: string;
}

export interface ProductoPayload {
  /** 3-150 caracteres */
  nombre: string;
  /** 3-80 caracteres */
  categoria: string;
  /** número entre 0 y 9999 */
  precio: number;
  /** opcional */
  disponible?: boolean;
}
