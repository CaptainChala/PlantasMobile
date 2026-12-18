import { z } from 'zod'

export const contactSchema = z.object({
  name: z.string().trim().min(1, 'Escribe tu nombre'),
  message: z.string().trim().min(5, 'Escribe un mensaje un poco más largo'),
})

export const plantSchema = z.object({
  name: z.string().trim().min(1, 'Escribe el nombre').max(120, 'Máximo 120 letras'),
  // "$15.000" es como se escribe un precio en Chile: se aceptan el signo, los puntos y los espacios.
  price: z
    .string()
    .transform((text) => text.replace(/[$.\s]/g, ''))
    .pipe(z.string().regex(/^\d{1,9}$/, 'Escribe el precio en pesos, sin decimales'))
    .transform(Number),
  description: z.string().trim(),
  care: z.string().trim(),
  is_available: z.boolean(),
})

export type PlantValues = z.infer<typeof plantSchema>

/** Primer error de cada campo, para mostrarlo junto a su input. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const issue of error.issues) errors[String(issue.path[0])] ??= issue.message
  return errors
}
