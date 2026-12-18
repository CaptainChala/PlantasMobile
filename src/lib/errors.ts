import { ApiError } from '../api/plants'

/** Los errores de la API ya vienen en español; el resto es que no hubo respuesta. */
export const errorMessage = (error: Error) =>
  error instanceof ApiError ? error.message : 'No hay conexión con el servidor. Intenta de nuevo.'
