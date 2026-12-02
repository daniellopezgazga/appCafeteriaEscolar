import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';

/**
 * Formulario de productos con las reglas del backend:
 * nombre obligatorio (3 a 150), categoria obligatoria (3 a 80),
 * precio obligatorio (número de 0 a 9999) y disponible (sí o no).
 */
export function crearFormProducto(fb: FormBuilder) {
  return fb.group({
    nombre: fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]),
    categoria: fb.nonNullable.control('', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(80)]),
    precio: fb.control<number | null>(null, [Validators.required, Validators.min(0), Validators.max(9999)]),
    disponible: fb.nonNullable.control(true),
  });
}
