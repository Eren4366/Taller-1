/**
 * Configuracion de acceso al backend.
 *
 * El backend se expone con un tunel de ngrok para que sea accesible
 * desde cualquier red sin depender de la IP local de la PC.
 */
export const API_URL = 'https://motocross-follow-civic.ngrok-free.dev';

/**
 * Evita la pagina de advertencia que ngrok muestra en el plan gratuito.
 * Se envia en todas las peticiones HTTP hechas desde el navegador.
 */
export const NGROK_HEADERS: Record<string, string> = {
  'ngrok-skip-browser-warning': 'true'
};
