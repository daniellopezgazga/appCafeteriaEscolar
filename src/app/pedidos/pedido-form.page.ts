import { DecimalPipe } from '@angular/common';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonList,
  IonSelect,
  IonSelectOption,
  IonSpinner,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { add, trash } from 'ionicons/icons';
import { forkJoin, map } from 'rxjs';
import { ApiError } from '../core/api/api-error';
import { todasLasPaginas } from '../core/api/todas-las-paginas';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { Cliente } from '../core/models/cliente';
import { Pedido, PedidoPayload, PedidoUpdatePayload, ProductoPedidoPayload } from '../core/models/pedido';
import { Producto } from '../core/models/producto';
import { ClienteService } from '../core/services/cliente.service';
import { PedidoService } from '../core/services/pedido.service';
import { ProductoService } from '../core/services/producto.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormPedido, crearRenglonProducto } from './pedido-form';

/** Sirve para /pedidos/nuevo (sin id) y /pedidos/:id/editar (con id). */
@Component({
  selector: 'app-pedido-form',
  templateUrl: 'pedido-form.page.html',
  // Cada producto del pedido se agrupa en un recuadro.
  styles: '.renglon { border: 1px solid var(--app-border); border-radius: var(--app-radius); padding: 0 var(--app-space-3) var(--app-space-2); margin-top: var(--app-space-3); }',
  imports: [
    DecimalPipe,
    ReactiveFormsModule,
    FieldErrorComponent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonContent,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption,
    IonList,
    IonLabel,
    IonIcon,
    IonButton,
    IonSpinner,
  ],
})
export class PedidoFormPage implements OnInit {
  protected readonly hoy = new Date().toLocaleDateString('en-CA');
  private readonly fb = inject(FormBuilder);
  private readonly pedidos = inject(PedidoService);
  private readonly clientes = inject(ClienteService);
  private readonly productos = inject(ProductoService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  /** Opciones de los selectores. */
  readonly clientesOpciones = signal<Cliente[]>([]);
  readonly productosDisponibles = signal<Producto[]>([]);

  /** Pedido cargado al editar: muestra sus productos sin permitir cambiarlos. */
  readonly pedido = signal<Pedido | null>(null);
  /** El servidor rechaza (409) cualquier cambio a un pedido entregado. */
  readonly entregado = computed(() => this.pedido()?.estado === 'entregado');

  readonly form = crearFormPedido(this.fb);
  readonly renglones = this.form.controls.productos;

  private readonly valoresRenglones = toSignal(this.renglones.valueChanges, {
    initialValue: this.renglones.getRawValue(),
  });

  /** Suma de cantidad × precio de los renglones; el total definitivo lo calcula el servidor. */
  readonly totalEstimado = computed(() => {
    const precios = new Map(this.productosDisponibles().map((p) => [p.id, Number(p.precio)] as const));
    return this.valoresRenglones().reduce((suma, r) => {
      const precio = r.producto_id ? (precios.get(r.producto_id) ?? 0) : 0;
      return suma + precio * (Number(r.cantidad) || 0);
    }, 0);
  });

  constructor() {
    addIcons({ add, trash });
  }

  ngOnInit() {
    const id = this.id();
    this.cargando.set(true);

    if (id === undefined) {
      // Alta: todos los clientes y solo los productos disponibles.
      forkJoin({
        clientes: todasLasPaginas((p) => this.clientes.list(p)),
        productos: todasLasPaginas((p) => this.productos.list(p)).pipe(
          map((lista) => lista.filter((p) => p.disponible)),
        ),
      }).subscribe({
        next: ({ clientes, productos }) => {
          this.clientesOpciones.set(clientes);
          this.productosDisponibles.set(productos);
          this.cargando.set(false);
        },
        error: (e: ApiError) => this.alFallar(e),
      });
      return;
    }

    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    // Edición: el servidor no acepta `productos`, así que ese control no participa.
    this.renglones.disable();
    forkJoin({
      pedido: this.pedidos.get(numero),
      clientes: todasLasPaginas((p) => this.clientes.list(p)),
    }).subscribe({
      next: ({ pedido, clientes }) => {
        this.clientesOpciones.set(clientes);
        this.pedido.set(pedido);
        this.form.patchValue({ cliente_id: pedido.cliente_id, fecha: pedido.fecha });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  agregarProducto() {
    this.renglones.push(crearRenglonProducto(this.fb));
  }

  quitarProducto(indice: number) {
    if (this.renglones.length > 1) {
      this.renglones.removeAt(indice);
    }
  }

  /** Un producto elegido en otro renglón no se ofrece otra vez (regla `distinct` del backend). */
  elegidoEnOtro(productoId: number, indice: number): boolean {
    return this.renglones.controls.some((r, i) => i !== indice && r.controls.producto_id.value === productoId);
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { cliente_id, fecha } = this.form.getRawValue();
    if (cliente_id === null) {
      return;
    }
    const id = this.id();

    this.guardando.set(true);
    const peticion =
      id === undefined
        ? this.pedidos.create({ cliente_id, fecha, productos: this.productosParaEnviar() } satisfies PedidoPayload)
        : this.pedidos.update(Number(id), { cliente_id, fecha } satisfies PedidoUpdatePayload);

    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Pedido registrado' : 'Pedido actualizado');
        await this.router.navigateByUrl('/pedidos');
      },
      error: (e: ApiError) => {
        this.guardando.set(false);
        this.alFallar(e);
      },
    });
  }

  /** Renglones en la forma que pide la API; las observaciones vacías se envían como null. */
  private productosParaEnviar(): ProductoPedidoPayload[] {
    return this.renglones.getRawValue().map((r) => {
      const observaciones = r.observaciones.trim();
      return {
        producto_id: Number(r.producto_id),
        cantidad: Number(r.cantidad),
        observaciones: observaciones === '' ? null : observaciones,
      };
    });
  }

  private alFallar(e: ApiError) {
    this.cargando.set(false);
    if (e.status === 404) {
      this.irANoEncontrado();
    } else if (e.status === 422 && e.fieldErrors) {
      // Claves como productos.0.cantidad se muestran bajo el campo de ese renglón.
      const sueltos = applyServerErrors(this.form, e.fieldErrors);
      this.errorGeneral.set(sueltos.length > 0 ? sueltos.join(' ') : null);
    } else {
      // 409 (pedido entregado), 422 sin fieldErrors (un producto dejó de estar disponible)
      // y cualquier otro error: mensaje general del servidor.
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
