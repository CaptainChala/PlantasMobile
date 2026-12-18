import { infiniteQueryOptions, keepPreviousData, queryOptions } from '@tanstack/react-query'
import { File } from 'expo-file-system'
import { API_URL } from '../lib/config'
import type { PlantValues } from '../lib/schemas'
import type { Page, Plant, PlantPhoto } from '../types/types'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

// DRF responde {"detail": "..."} o {"campo": ["...", "..."]}.
const errorText = (body: unknown) =>
  Object.values(body ?? {})
    .flat()
    .filter((value) => typeof value === 'string')
    .join('\n')

async function request(path: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(`${API_URL}${path}`, init)
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(errorText(body) || `${res.status} al pedir ${path}`, res.status)
  }
  return res
}

export async function getJson<T>(path: string): Promise<T> {
  return (await request(path)).json() as Promise<T>
}

export const plantQueries = {
  all: () => ['plants'] as const,
  // Las listas comparten prefijo: al editar una planta se invalidan todas las búsquedas juntas.
  lists: () => [...plantQueries.all(), 'list'] as const,
  list: (search: string) =>
    infiniteQueryOptions({
      queryKey: [...plantQueries.lists(), search],
      queryFn: ({ pageParam }) =>
        getJson<Page<Plant>>(`/api/plants/?page=${pageParam}&search=${encodeURIComponent(search)}`),
      initialPageParam: 1,
      getNextPageParam: (last, pages) => (last.next ? pages.length + 1 : undefined),
      // Deja la lista anterior en pantalla mientras llega la búsqueda nueva.
      placeholderData: keepPreviousData,
    }),
  // Una sola planta: su propia etiqueta de cache y la ruta completa
  detail: (id: string) =>
    queryOptions({
      queryKey: [...plantQueries.all(), id],
      queryFn: () => getJson<Plant>(`/api/plants/${id}/`),
    }),
}

const auth = (token: string) => ({ Authorization: `Token ${token}` })
const json = { 'Content-Type': 'application/json' }

export async function login(username: string, password: string): Promise<string> {
  const res = await request('/api/login/', {
    method: 'POST',
    headers: json,
    body: JSON.stringify({ username, password }),
  })
  return ((await res.json()) as { token: string }).token
}

/** Sin id crea; con id actualiza. */
export async function savePlant(token: string, id: string | undefined, values: PlantValues): Promise<Plant> {
  const res = await request(id ? `/api/plants/${id}/` : '/api/plants/', {
    method: id ? 'PATCH' : 'POST',
    headers: { ...auth(token), ...json },
    body: JSON.stringify(values),
  })
  return res.json() as Promise<Plant>
}

export async function deletePlant(token: string, id: string): Promise<void> {
  await request(`/api/plants/${id}/`, { method: 'DELETE', headers: auth(token) })
}

export async function uploadPhoto(token: string, plantId: string, uri: string): Promise<PlantPhoto> {
  const body = new FormData()
  body.append('plant', plantId)
  // El fetch de Expo no acepta el clásico { uri, name, type }: pide un File.
  body.append('image', new File(uri))
  // Sin Content-Type a mano: fetch lo pone junto con el boundary.
  const res = await request('/api/photos/', { method: 'POST', headers: auth(token), body })
  return res.json() as Promise<PlantPhoto>
}

export async function deletePhoto(token: string, photoId: number): Promise<void> {
  await request(`/api/photos/${photoId}/`, { method: 'DELETE', headers: auth(token) })
}
