import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { colors, font } from '../components/theme'

// Un solo QueryClient para toda la app: es la caché compartida.
const queryClient = new QueryClient()

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { ...font.header, color: colors.text },
          headerTintColor: colors.text,
          headerShadowVisible: false,
          // El header nativo no acepta bordes: la línea va arriba del contenido.
          contentStyle: { backgroundColor: colors.background, borderTopWidth: 1, borderTopColor: colors.line },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Plantas' }} />
        <Stack.Screen name="favorites" options={{ title: 'Favoritas' }} />
        <Stack.Screen name="login" options={{ title: 'Administrar' }} />
        <Stack.Screen name="plant/[id]" options={{ title: 'Detalle' }} />
        <Stack.Screen name="plant/form" options={{ title: 'Nueva planta' }} />
      </Stack>
    </QueryClientProvider>
  )
}
