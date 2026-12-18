const clp = new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' })

export const formatCLP = (amount: number) => clp.format(amount)

export function whatsappLink(phone: string, plantName: string, name: string, message: string): string {
  const text = `Hola, soy ${name}. Me interesa la planta "${plantName}". ${message}`
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`
}
