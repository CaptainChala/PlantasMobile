import Ionicons from '@expo/vector-icons/Ionicons'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { StyleSheet, Text, View } from 'react-native'
import { colors, font } from '../components/theme'

// Un solo QueryClient para toda la app: es la caché compartida.
const queryClient = new QueryClient()

/** "Plantas de Luz" con un sol sobre "Luz" (por la dueña de la tienda). */
function TituloLuz() {
  return (
    <View style={styles.titulo} accessible accessibilityRole="header" accessibilityLabel="Plantas de Luz">
      <Text style={styles.tituloTexto}>Plantas de </Text>
      <View style={styles.luz}>
        <Ionicons name="sunny" size={18} color={colors.sun} />
        <Text style={[styles.tituloTexto, styles.luzTexto]}>Luz</Text>
      </View>
    </View>
  )
}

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
        <Stack.Screen name="index" options={{ title: 'Plantas de Luz', headerTitle: () => <TituloLuz />, headerTitleAlign: 'center' }} />
        <Stack.Screen name="favorites" options={{ title: 'Favoritas' }} />
        <Stack.Screen name="login" options={{ title: 'Administrar' }} />
        <Stack.Screen name="plant/[id]" options={{ title: 'Detalle' }} />
        <Stack.Screen name="plant/form" options={{ title: 'Nueva planta' }} />
      </Stack>
    </QueryClientProvider>
  )
}

const styles = StyleSheet.create({
  titulo: { flexDirection: 'row', alignItems: 'flex-end' },
  tituloTexto: { ...font.header, color: colors.text },
  luz: { alignItems: 'center' },
  luzTexto: { color: colors.primary, fontWeight: '700' },
})
