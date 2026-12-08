import { DESCRIPCION_MAX, DESCRIPCION_MIN, TIPOS_SERVICIO, type TipoServicio } from '@/types/solicitud';

export interface ErroresSolicitud {
  tipoServicio?: string;
  descripcion?: string;
}

// Validación en cliente para dar feedback inmediato; el backend valida igual.
export function validarSolicitud(input: { tipoServicio: TipoServicio | null; descripcion: string }): ErroresSolicitud {
  const e: ErroresSolicitud = {};
  if (!input.tipoServicio || !TIPOS_SERVICIO.includes(input.tipoServicio)) {
    e.tipoServicio = 'Selecciona un tipo de servicio';
  }
  const largo = input.descripcion.trim().length;
  if (largo < DESCRIPCION_MIN) e.descripcion = `Describe el problema (mínimo ${DESCRIPCION_MIN} caracteres)`;
  else if (largo > DESCRIPCION_MAX) e.descripcion = `Máximo ${DESCRIPCION_MAX} caracteres`;
  return e;
}
