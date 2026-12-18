import { contactSchema, fieldErrors, plantSchema } from './schemas'

const plant = { name: 'Cactus', price: '5000', description: '', care: '', is_available: true }

test.each([
  ['15000', 15000],
  ['$15.000', 15000],
  [' 1 000 ', 1000],
])('acepta el precio %s', (price, expected) => {
  expect(plantSchema.parse({ ...plant, price }).price).toBe(expected)
})

test.each(['', '1,5', '-100', 'mil', '9999999999'])('rechaza el precio "%s"', (price) => {
  const result = plantSchema.safeParse({ ...plant, price })
  expect(fieldErrors(result.error!)).toHaveProperty('price')
})

test('la consulta exige nombre, y los espacios no cuentan', () => {
  const result = contactSchema.safeParse({ name: '   ', message: '¿Está disponible?' })
  expect(fieldErrors(result.error!)).toEqual({ name: 'Escribe tu nombre' })
})
