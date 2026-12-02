export interface Promocion {
  id: number;
  titulo: string;
  descripcion: string;
  /** YYYY-MM-DD */
  fecha: string;
  created_at: string;
  updated_at: string;
}

export interface PromocionPayload {
  /** 3-150 caracteres */
  titulo: string;
  /** mínimo 3 caracteres */
  descripcion: string;
  /** YYYY-MM-DD */
  fecha: string;
}
