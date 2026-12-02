import { FormBuilder, Validators } from '@angular/forms';
import { fechaIso, hoyIso } from '../core/forms/validators';

/**
 * Un renglón de producto del pedido con las reglas del backend:
 * producto obligatorio, cantidad de 1 a 99 y observaciones opcionales (máximo 255).
 */
export function crearRenglonProducto(fb: FormBuilder) {
  return fb.group({
    producto_id: fb.control<number | null>(null, Validators.required),
    cantidad: fb.nonNullable.control(1, [Validators.required, Validators.min(1), Validators.max(99)]),
    observaciones: fb.nonNullable.control('', Validators.maxLength(255)),
  });
}

/**
 * Formulario de pedidos con las reglas del backend:
 * cliente obligatorio, fecha YYYY-MM-DD obligatoria y, solo al crear, al menos un producto.
 * En edición el control `productos` se deshabilita: el servidor no permite cambiarlos.
 */
export function crearFormPedido(fb: FormBuilder) {
  return fb.group({
    cliente_id: fb.control<number | null>(null, Validators.required),
    fecha: fb.nonNullable.control(hoyIso(), [Validators.required, fechaIso]),
    productos: fb.array([crearRenglonProducto(fb)], Validators.required),
  });
}

/** Formulario de entrega: observaciones opcionales (máximo 255). */
export function crearFormEntrega(fb: FormBuilder) {
  return fb.nonNullable.group({
    observaciones: ['', Validators.maxLength(255)],
  });
}
