import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { ApiResponse } from '../api/api.models';
import { WritableApiService } from '../api/writable-api.service';
import { EntregaPayload, Pedido, PedidoPayload, PedidoUpdatePayload } from '../models/pedido';

@Injectable({ providedIn: 'root' })
export class PedidoService extends WritableApiService<Pedido, PedidoPayload, PedidoUpdatePayload> {
  protected readonly resource = 'pedido';

  /** Marca el pedido como entregado. Las observaciones son opcionales. */
  entregar(id: number, payload?: EntregaPayload): Observable<Pedido> {
    return this.http
      .post<ApiResponse<Pedido>>(`${this.url}/${id}/entrega`, payload ?? {})
      .pipe(map((r) => r.data));
  }
}
