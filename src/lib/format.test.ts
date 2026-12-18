import { formatCLP, whatsappLink } from './format'

test('formatea pesos chilenos sin decimales', () => {
  expect(formatCLP(15000).replace(/\s/g, ' ')).toBe('$15.000')
})

test('el link de WhatsApp escapa lo que escribe el cliente', () => {
  const [base, text] = whatsappLink('56912345678', 'Monstera & Pothos', 'Ana', '¿Precio?').split('?text=')
  expect(base).toBe('https://wa.me/56912345678')
  expect(text).not.toContain('&')
  expect(decodeURIComponent(text)).toBe('Hola, soy Ana. Me interesa la planta "Monstera & Pothos". ¿Precio?')
})
