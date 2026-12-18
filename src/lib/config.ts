// EXPO_PUBLIC_* se incrusta en el bundle al arrancar: reinicia `pnpm start` si cambias el .env.
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000'

// Sin número no se inventa uno: los clientes le escribirían a un desconocido.
export const WHATSAPP_NUMBER = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER ?? ''
