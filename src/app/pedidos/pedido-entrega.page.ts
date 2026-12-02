import { DecimalPipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonItem,
  IonLabel,
  IonList,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { EntregaPayload, Pedido } from '../core/models/pedido';
import { PedidoService } from '../core/services/pedido.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormEntrega } from './pedido-form';

/** Pantalla /pedidos/:id/entrega: muestra el pedido y lo marca como entregado. */
@Component({
  selector: 'app-pedido-entrega',
  templateUrl: 'pedido-entrega.page.html',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    RouterLink,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonLabel,
    IonList,
    IonTextarea,
    IonButton,
    IonSpinner,
  ],
})
export class PedidoEntregaPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly pedidos = inject(PedidoService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input.required<string>();

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);
  readonly pedido = signal<Pedido | null>(null);

  readonly form = crearFormEntrega(this.fb);

  ngOnInit() {
    const numero = Number(this.id());
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.pedidos.get(numero).subscribe({
      next: (pedido) => {
        this.pedido.set(pedido);
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  /** Sin observaciones no se envía cuerpo: el servidor solo cambia el estado. */
  cuerpo(): EntregaPayload | undefined {
    const observaciones = this.form.controls.observaciones.value.trim();
    return observaciones !== '' ? { observaciones } : undefined;
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.guardando.set(true);
    this.pedidos.entregar(Number(this.id()), this.cuerpo()).subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito('Pedido entregado');
        await this.router.navigateByUrl('/pedidos');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      // 409 (el pedido ya fue entregado) y cualquier otro error: mensaje del servidor tal cual.
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/pedidos' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
