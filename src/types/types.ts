export type PlantPhoto = { id: number; image: string }

export type Plant = {
  id: number
  name: string
  description: string
  care: string
  price: number
  is_available: boolean
  photos: PlantPhoto[]
}

export type Page<T> = { count: number; next: string | null; previous: string | null; results: T[] }
