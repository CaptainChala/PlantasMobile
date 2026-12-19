import Ionicons from '@expo/vector-icons/Ionicons'
import { useInfiniteQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { plantQueries } from '../api/plants'
import { PlantRow } from '../components/PlantRow'
import { colors } from '../components/theme'
import { type IconName, LoadError, Loading, StateView } from '../components/ui'
import { useDebounced } from '../hooks/useDebounced'
import { useSession } from '../hooks/useSession'

export default function Home() {
  // Dos valores: lo que se escribe y lo que se busca (recién al dejar de escribir).
  const [text, setText] = useState('')
  const [focused, setFocused] = useState(false)
  const search = useDebounced(text.trim())
  const query = useInfiniteQuery(plantQueries.list(search))
  const { token, logout } = useSession()
  const { bottom } = useSafeAreaInsets()

  const confirmLogout = () =>
    Alert.alert('¿Cerrar sesión?', undefined, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Cerrar sesión', onPress: () => void logout() },
    ])

  // `data` primero: si falla un refresco, la lista que ya había sigue en pantalla.
  const content = query.data ? (
    <FlatList
      data={query.data.pages.flatMap((page) => page.results)}
      keyExtractor={(plant) => String(plant.id)}
      renderItem={({ item }) => <PlantRow plant={item} />}
      contentContainerStyle={[styles.list, { paddingBottom: 16 + bottom }]}
      keyboardShouldPersistTaps="handled"
      refreshControl={
        <RefreshControl
          refreshing={query.isRefetching}
          onRefresh={() => void query.refetch()}
          colors={[colors.primary]}
          tintColor={colors.primary}
        />
      }
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetching) void query.fetchNextPage()
      }}
      ListFooterComponent={
        query.isFetchingNextPage ? (
          <View style={styles.footer}>
            <ActivityIndicator color={colors.primary} />
            <Text style={styles.footerText}>Cargando más plantas…</Text>
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        search ? (
          <StateView icon="search" color={colors.textMuted} bg="#EEF0EC" title={`Nada con “${search}”`} />
        ) : (
          <StateView
            icon="leaf-outline"
            color={colors.primary}
            bg={colors.primarySoft}
            title="No hay plantas todavía"
          />
        )
      }
    />
  ) : query.isError ? (
    <LoadError message="No se pudo cargar" onRetry={() => query.refetch()} />
  ) : (
    <Loading />
  )

  return (
    <View style={styles.screen}>
      <View style={styles.chips}>
        <Chip title="Favoritas" icon="heart-outline" iconColor={colors.favorite} onPress={() => router.push('/favorites')} />
        {token ? (
          <>
            <Chip title="Nueva" icon="add" primary onPress={() => router.push('/plant/form')} />
            <Chip title="Salir" icon="log-out-outline" onPress={confirmLogout} end />
          </>
        ) : (
          <Chip title="Administrar" icon="lock-closed-outline" onPress={() => router.push('/login')} end />
        )}
      </View>
      <View style={[styles.search, (focused || text !== '') && styles.searchActive]}>
        <Ionicons name="search" size={22} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          value={text}
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Buscar planta"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Buscar planta"
          autoCorrect={false}
          returnKeyType="search"
        />
        {text !== '' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Limpiar búsqueda"
            onPress={() => setText('')}
            style={styles.clear}
          >
            <Ionicons name="close" size={22} color={colors.textMuted} />
          </Pressable>
        )}
      </View>
      {content}
    </View>
  )
}

type ChipProps = {
  title: string
  icon: IconName
  onPress: () => void
  iconColor?: string
  primary?: boolean
  /** Empuja el chip al extremo derecho de la fila. */
  end?: boolean
}

function Chip({ title, icon, onPress, iconColor = colors.textMuted, primary, end }: ChipProps) {
  const color = primary ? colors.surface : colors.text
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.chip, primary && styles.chipPrimary, end && styles.chipEnd]}
    >
      <Ionicons name={icon} size={20} color={primary ? color : iconColor} />
      <Text style={[styles.chipText, { color }]}>{title}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  // wrap: en pantallas angostas o con letra grande, "Salir" baja en vez de salirse.
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 16, paddingHorizontal: 16 },
  chip: {
    minHeight: 48,
    borderRadius: 999,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipEnd: { marginLeft: 'auto' },
  chipText: { fontSize: 16, fontWeight: '600' },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginHorizontal: 16,
    marginBottom: 14,
    minHeight: 52,
    paddingLeft: 14,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    backgroundColor: colors.surface,
  },
  searchActive: { borderWidth: 2, borderColor: colors.primary },
  searchInput: { flex: 1, alignSelf: 'stretch', paddingHorizontal: 10, fontSize: 16, color: colors.text },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  list: { flexGrow: 1, paddingHorizontal: 16 },
  footer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 10, padding: 16 },
  footerText: { fontSize: 16, color: colors.textMuted },
})
