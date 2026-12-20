import { z } from 'zod'
import { getJson, plantQueries } from './plants'

const Id = z.object({ id: z.number() })

const respond = (status: number, body: unknown) => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body })
}

test('getJson devuelve el JSON cuando responde 200', async () => {
  respond(200, { id: 1 })
  await expect(getJson('/api/plants/1/', Id)).resolves.toEqual({ id: 1 })
})

test('getJson lanza error con un 404 (fetch solo no lo hace)', async () => {
  respond(404, {})
  await expect(getJson('/api/plants/99/', Id)).rejects.toThrow('404')
})

test('detail tiene su propia queryKey', () => {
  expect(plantQueries.detail('1').queryKey).toEqual(['plants', '1'])
})

test('el error muestra lo que explica la API', async () => {
  respond(400, { price: ['Precio inválido.'] })
  await expect(getJson('/api/plants/', Id)).rejects.toThrow('Precio inválido.')
})

test('una respuesta con otra forma es un error claro, no datos a medias', async () => {
  respond(200, { id: '1' })
  await expect(getJson('/api/plants/1/', Id)).rejects.toThrow('El servidor respondió algo inesperado.')
})
