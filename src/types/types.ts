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

/** Página de DRF (PageNumberPagination) con los ítems que se le indiquen. */
export const pageSchema = <T extends z.ZodType>(item: T) =>
  z.object({ count: z.number(), next: z.string().nullable(), previous: z.string().nullable(), results: z.array(item) })
