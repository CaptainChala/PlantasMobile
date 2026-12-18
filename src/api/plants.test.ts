import { getJson, plantQueries } from './plants'

const respond = (status: number, body: unknown) => {
  globalThis.fetch = jest.fn().mockResolvedValue({ ok: status < 400, status, json: async () => body })
}

test('getJson devuelve el JSON cuando responde 200', async () => {
  respond(200, { id: 1 })
  await expect(getJson('/api/plants/1/')).resolves.toEqual({ id: 1 })
})

test('getJson lanza error con un 404 (fetch solo no lo hace)', async () => {
  respond(404, {})
  await expect(getJson('/api/plants/99/')).rejects.toThrow('404')
})

test('detail tiene su propia queryKey', () => {
  expect(plantQueries.detail('1').queryKey).toEqual(['plants', '1'])
})

test('el error muestra lo que explica la API', async () => {
  respond(400, { price: ['Precio inválido.'] })
  await expect(getJson('/api/plants/')).rejects.toThrow('Precio inválido.')
})
