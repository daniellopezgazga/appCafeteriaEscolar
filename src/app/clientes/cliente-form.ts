import { FormBuilder, Validators } from '@angular/forms';
import { textoRequerido } from '../core/forms/validators';
import { TipoCliente } from '../core/models/cliente';

/**
 * Formulario de clientes con las reglas del backend:
 * nombre obligatorio (3 a 150 caracteres), teléfono obligatorio (máximo 15, único)
 * y tipo 'alumno' o 'docente'.
 */
export function crearFormCliente(fb: FormBuilder) {
  return fb.nonNullable.group({
    nombre: ['', [Validators.required, textoRequerido, Validators.minLength(3), Validators.maxLength(150)]],
    telefono: ['', [Validators.required, textoRequerido, Validators.maxLength(15)]],
    tipo: ['alumno' as TipoCliente, [Validators.required]],
  });
}
