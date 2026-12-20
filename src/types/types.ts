import { z } from 'zod'

// Contrato con la API: el tipo sale del schema, así el tipo y la validación no pueden desalinearse.
export const PlantPhotoSchema = z.object({ id: z.number(), image: z.string() })
export type PlantPhoto = z.infer<typeof PlantPhotoSchema>

export const PlantSchema = z.object({
  id: z.number(),
  name: z.string(),
  description: z.string(),
  care: z.string(),
  price: z.number(),
  is_available: z.boolean(),
  photos: z.array(PlantPhotoSchema),
})
export type Plant = z.infer<typeof PlantSchema>

/** Sugerencia de /api/identify/ (Pl@ntNet): score va de 0 a 1. */
export const PlantMatchSchema = z.object({ name: z.string(), scientific_name: z.string(), score: z.number() })
export type PlantMatch = z.infer<typeof PlantMatchSchema>

/** Página de DRF (PageNumberPagination) con los ítems que se le indiquen. */
export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({ count: z.number(), next: z.string().nullable(), previous: z.string().nullable(), results: z.array(item) })
