import AsyncStorage from '@react-native-async-storage/async-storage'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native'
import * as ImagePicker from 'expo-image-picker'
import { router } from 'expo-router'
import type { ReactElement } from 'react'
import { Alert } from 'react-native'
import Home from './app/index'
import PlantFormScreen from './app/plant/form'

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-secure-store', () => ({ getItemAsync: async () => 'token-123' }))
jest.mock('expo-file-system', () => ({ File: jest.fn((uri: string) => uri) }))
jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(),
  UIImagePickerPreferredAssetRepresentationMode: { Compatible: 'compatible' },
}))
jest.mock('expo-router/react-navigation', () => ({ useHeaderHeight: () => 0 }))
jest.mock('react-native-safe-area-context', () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }))
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), push: jest.fn() },
  useLocalSearchParams: () => ({}),
  Link: ({ children }: { children: unknown }) => children,
  Stack: { Screen: () => null },
  Redirect: () => null,
}))

const cactus = { id: 7, name: 'Cactus', description: '', care: '', price: 5000, is_available: true, photos: [] }
const page = { count: 1, next: null, previous: null, results: [cactus] }
const respond = (status: number, body: unknown) => ({ ok: status < 400, status, json: async () => body })

const fetchMock = jest.fn()
let client: QueryClient

beforeEach(async () => {
  jest.clearAllMocks()
  fetchMock.mockReset()
  globalThis.fetch = fetchMock
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  await AsyncStorage.clear()
})
afterEach(() => client.clear())

const show = (ui: ReactElement) => render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>)

test('la lista muestra el error y se recupera con Reintentar', async () => {
  fetchMock.mockResolvedValueOnce(respond(500, null)).mockResolvedValue(respond(200, page))
  await show(<Home />)
  await fireEvent.press(await screen.findByText('Reintentar'))
  expect(await screen.findByText('Cactus')).toBeTruthy()
})

test('escribir rápido busca una sola vez, con el texto final', async () => {
  fetchMock.mockResolvedValue(respond(200, page))
  await show(<Home />)
  await screen.findByText('Cactus')
  for (const text of ['c', 'ca', 'cac']) await fireEvent.changeText(screen.getByLabelText('Buscar planta'), text)
  await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
  expect(fetchMock.mock.calls[1][0]).toContain('search=cac')
})

test('el corazón guarda solo el id en el teléfono', async () => {
  fetchMock.mockResolvedValue(respond(200, page))
  await show(<Home />)
  await fireEvent.press(await screen.findByLabelText('Guardar Cactus en favoritas'))
  await waitFor(async () => expect(await AsyncStorage.getItem('favorites')).toBe('[7]'))
})

test('si falla una foto, reintentar no duplica la planta ni las fotos ya subidas', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///a.jpg' }, { uri: 'file:///b.jpg' }],
  } as ImagePicker.ImagePickerResult)
  fetchMock
    .mockResolvedValueOnce(respond(201, cactus))
    .mockResolvedValueOnce(respond(201, { id: 1, image: 'http://x/a.jpg' }))
    .mockResolvedValueOnce(respond(400, { image: ['La foto pesa más de 5 MB.'] }))
    .mockResolvedValueOnce(respond(200, cactus))
    .mockResolvedValueOnce(respond(201, { id: 2, image: 'http://x/b.jpg' }))

  await show(<PlantFormScreen />)
  await fireEvent.changeText(await screen.findByLabelText('Nombre'), 'Cactus')
  await fireEvent.changeText(screen.getByLabelText('Precio'), '5.000')
  await fireEvent.press(screen.getByText('Elegir de galería'))
  await waitFor(() => expect(screen.getAllByLabelText('Quitar foto')).toHaveLength(2))

  await fireEvent.press(screen.getByText('Guardar'))
  expect(await screen.findByText('La foto pesa más de 5 MB.')).toBeTruthy()
  expect(router.back).not.toHaveBeenCalled()

  await fireEvent.press(screen.getByText('Guardar'))
  await waitFor(() => expect(router.back).toHaveBeenCalled())
  const calls = fetchMock.mock.calls.map(([url, init]) => `${init.method} ${new URL(url).pathname}`)
  expect(calls).toEqual([
    'POST /api/plants/',
    'POST /api/photos/',
    'POST /api/photos/',
    'PATCH /api/plants/7/',
    'POST /api/photos/',
  ])
})

test('sugerir nombre manda la foto nueva y llena el nombre solo si se acepta', async () => {
  jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'file:///a.jpg' }],
  } as ImagePicker.ImagePickerResult)
  fetchMock.mockResolvedValueOnce(
    respond(200, { name: 'Costilla de Adán', scientific_name: 'Monstera deliciosa', score: 0.87 }),
  )
  const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {})

  await show(<PlantFormScreen />)
  await fireEvent.press(await screen.findByText('Elegir de galería'))
  await fireEvent.press(await screen.findByText('Sugerir nombre'))
  await waitFor(() => expect(alert).toHaveBeenCalled())

  const [title, message, buttons] = alert.mock.calls[0]
  expect(title).toBe('¿Es Costilla de Adán?')
  expect(message).toContain('87%')
  expect(new URL(fetchMock.mock.calls[0][0]).pathname).toBe('/api/identify/')
  await act(() => buttons![1].onPress!())
  expect(screen.getByDisplayValue('Costilla de Adán')).toBeTruthy()
})
