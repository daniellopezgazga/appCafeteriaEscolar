import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonBackButton,
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonSpinner,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { ApiError } from '../core/api/api-error';
import { applyServerErrors } from '../core/forms/apply-server-errors';
import { ProductoPayload } from '../core/models/producto';
import { ProductoService } from '../core/services/producto.service';
import { FieldErrorComponent } from '../shared/field-error/field-error.component';
import { crearFormProducto } from './producto-form';

/** Sirve para /productos/nuevo (sin id) y /productos/:id/editar (con id). */
@Component({
  selector: 'app-producto-form',
  templateUrl: 'producto-form.page.html',
  imports: [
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
    IonToggle,
    IonButton,
    IonSpinner,
  ],
})
export class ProductoFormPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productos = inject(ProductoService);
  private readonly router = inject(Router);
  private readonly toasts = inject(ToastController);

  /** Parámetro de ruta :id (llega por withComponentInputBinding). */
  readonly id = input<string>();
  readonly esEdicion = computed(() => this.id() !== undefined);

  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly errorGeneral = signal<string | null>(null);

  readonly form = crearFormProducto(this.fb);

  ngOnInit() {
    const id = this.id();
    if (id === undefined) {
      return;
    }
    const numero = Number(id);
    if (!Number.isInteger(numero) || numero < 1) {
      this.irANoEncontrado();
      return;
    }
    this.cargando.set(true);
    this.productos.get(numero).subscribe({
      next: (producto) => {
        this.form.setValue({
          nombre: producto.nombre,
          categoria: producto.categoria,
          // La API manda el precio como texto ("20.00"); el campo trabaja con números.
          precio: Number(producto.precio),
          disponible: producto.disponible,
        });
        this.cargando.set(false);
      },
      error: (e: ApiError) => this.alFallar(e),
    });
  }

  guardar() {
    this.errorGeneral.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { nombre, categoria, precio, disponible } = this.form.getRawValue();
    const payload: ProductoPayload = {
      nombre: nombre.trim(),
      categoria: categoria.trim(),
      precio: Number(precio),
      disponible,
    };
    const id = this.id();
    const peticion = id === undefined ? this.productos.create(payload) : this.productos.update(Number(id), payload);

    this.guardando.set(true);
    peticion.subscribe({
      next: async () => {
        this.guardando.set(false);
        await this.avisarExito(id === undefined ? 'Producto creado' : 'Producto actualizado');
        await this.router.navigateByUrl('/productos');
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
      // 422 sin fieldErrors y cualquier otro error: mensaje del servidor tal cual.
      this.errorGeneral.set(e.message);
    }
  }

  private irANoEncontrado() {
    this.router.navigate(['/no-encontrado'], { queryParams: { volver: '/productos' }, replaceUrl: true });
  }

  private async avisarExito(message: string) {
    const toast = await this.toasts.create({ message, color: 'success', duration: 2500, position: 'bottom' });
    await toast.present();
  }
}
