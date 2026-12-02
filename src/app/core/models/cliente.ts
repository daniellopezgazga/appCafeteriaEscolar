export type TipoCliente = 'alumno' | 'docente';

export interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  tipo: TipoCliente;
  created_at: string;
  updated_at: string;
}

export interface ClientePayload {
  /** 3-150 caracteres */
  nombre: string;
  /** máximo 15 caracteres, único */
  telefono: string;
  /** opcional; solo 'alumno' o 'docente' */
  tipo?: TipoCliente;
}
