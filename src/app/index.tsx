import { useInfiniteQuery } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { plantQueries } from '../api/plants'
import { PlantRow } from '../components/PlantRow'
import { Button, colors, LoadError, Loading } from '../components/ui'
import { useDebounced } from '../hooks/useDebounced'
import { useSession } from '../hooks/useSession'

export default function Home() {
  // Dos valores: lo que se escribe y lo que se busca (recién al dejar de escribir).
  const [text, setText] = useState('')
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
      contentContainerStyle={{ paddingBottom: bottom }}
      keyboardShouldPersistTaps="handled"
      refreshing={query.isRefetching}
      onRefresh={() => query.refetch()}
      onEndReached={() => {
        if (query.hasNextPage && !query.isFetching) void query.fetchNextPage()
      }}
      ListFooterComponent={query.isFetchingNextPage ? <ActivityIndicator /> : undefined}
      ListEmptyComponent={
        <Text style={styles.empty}>{search ? `Nada con "${search}"` : 'No hay plantas todavía'}</Text>
      }
    />
  ) : query.isError ? (
    <LoadError message="No se pudo cargar" onRetry={() => query.refetch()} />
  ) : (
    <Loading />
  )

  return (
    <View style={styles.screen}>
      <View style={styles.actions}>
        <Button title="♥ Favoritas" kind="plain" onPress={() => router.push('/favorites')} />
        {token ? (
          <>
            <Button title="+ Nueva" kind="plain" onPress={() => router.push('/plant/form')} />
            <Button title="Salir" kind="plain" onPress={confirmLogout} />
          </>
        ) : (
          <Button title="Administrar" kind="plain" onPress={() => router.push('/login')} />
        )}
      </View>
      <TextInput
        style={styles.search}
        value={text}
        onChangeText={setText}
        placeholder="Buscar planta"
        placeholderTextColor="#667"
        accessibilityLabel="Buscar planta"
        autoCorrect={false}
        returnKeyType="search"
      />
      {content}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 4 },
  search: {
    marginHorizontal: 16,
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#000',
  },
  empty: { padding: 24, textAlign: 'center' },
})
