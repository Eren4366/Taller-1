/**
 * Respuesta estandar del backend para las operaciones que
 * registran, modifican, eliminan o habilitan datos.
 * El titulo y el mensaje los define el backend.
 */
export interface RespuestaApi<T> {
  titulo: string;
  mensaje: string;
  datos: T;
}
