import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'

// Un solo QueryClient para toda la app: es la caché compartida.
const queryClient = new QueryClient()

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack screenOptions={{ headerStyle: { backgroundColor: '#e8f5e9' }, contentStyle: { backgroundColor: '#fff' } }}>
        <Stack.Screen name="index" options={{ title: 'Plantas' }} />
        <Stack.Screen name="favorites" options={{ title: 'Favoritas' }} />
        <Stack.Screen name="login" options={{ title: 'Administrar' }} />
        <Stack.Screen name="plant/[id]" options={{ title: 'Detalle' }} />
        <Stack.Screen name="plant/form" options={{ title: 'Nueva planta' }} />
      </Stack>
    </QueryClientProvider>
  )
}
