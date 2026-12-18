import AsyncStorage from '@react-native-async-storage/async-storage'
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import { z } from 'zod'

const KEY = 'favorites'

async function readFavorites(): Promise<number[]> {
  try {
    return z.array(z.number()).parse(JSON.parse((await AsyncStorage.getItem(KEY)) ?? '[]'))
  } catch {
    return [] // JSON dañado: mejor empezar de cero que dejar la app sin abrir
  }
}

const favoritesQuery = queryOptions({
  queryKey: ['favorites'],
  queryFn: readFavorites,
  staleTime: Infinity,
  gcTime: Infinity,
})

/** Favoritos guardados en el teléfono. Solo ids: el precio y el stock siempre vienen de la API. */
export function useFavorites() {
  const queryClient = useQueryClient()
  const { data: favorites } = useQuery(favoritesQuery)

  const toggle = (id: number) => {
    const current = queryClient.getQueryData(favoritesQuery.queryKey)
    if (!current) return // aún cargando: guardar ahora borraría los que ya había
    const next = current.includes(id) ? current.filter((favorite) => favorite !== id) : [...current, id]
    queryClient.setQueryData(favoritesQuery.queryKey, next)
    void AsyncStorage.setItem(KEY, JSON.stringify(next))
  }

  return { favorites, toggle }
}
