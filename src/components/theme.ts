export const colors = {
  primary: '#1E5B37', // botón primario, precio, links, íconos activos
  primaryPressed: '#15432A',
  primarySoft: '#E6F0E8', // botón secundario, fondo "sin foto"
  primarySoftBorder: '#D3E2D6',
  background: '#F7F6F2', // fondo de pantalla y header
  surface: '#FFFFFF', // tarjetas, inputs
  line: '#E4E7E1',
  text: '#1B231D',
  textMuted: '#56635A',
  inputBorder: '#7F8B83', // 3,6:1 sobre blanco
  favorite: '#C8372D', // solo el corazón marcado
  sun: '#E8A93A', // sol del título, el mismo amarillo del ícono un poco más oscuro para el fondo claro
  danger: '#B3261E',
  dangerSoft: '#FCECEA',
  disabledBg: '#DDE1DA',
  disabledInputBg: '#F1F2EE',
  disabledInputBorder: '#C9CFC7',
  switchOff: '#A3AFA6',
  photoBadgeBg: 'rgba(27,35,29,0.6)',
}

// Fuente del sistema (Roboto / SF).
export const font = {
  title: { fontSize: 28, lineHeight: 34, fontWeight: '700' },
  header: { fontSize: 20, fontWeight: '600' },
  priceLg: { fontSize: 24, fontWeight: '700' },
  section: { fontSize: 18, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  label: { fontSize: 16, fontWeight: '600' },
  price: { fontSize: 16, fontWeight: '700' },
  help: { fontSize: 15 },
  tag: { fontSize: 14, fontWeight: '600' },
} as const

/** Tarjeta blanca con sombra suave: filas, Cuidados, Consultar, Disponible. */
export const card = {
  backgroundColor: colors.surface,
  borderRadius: 16,
  elevation: 2,
  shadowColor: colors.text,
  shadowOpacity: 0.06,
  shadowRadius: 8,
  shadowOffset: { width: 0, height: 2 },
}
