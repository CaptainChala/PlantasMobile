import { useQueries } from '@tanstack/react-query'
import { FlatList, StyleSheet } from 'react-native'
import { ApiError, plantQueries } from '../api/plants'
import { PlantRow } from '../components/PlantRow'
import { colors } from '../components/theme'
import { LoadError, Loading, StateView } from '../components/ui'
import { useFavorites } from '../hooks/useFavorites'

export default function Favorites() {
  const { favorites } = useFavorites()
  // Se piden por id: una favorita puede estar en una página de la lista que aún no se cargó.
  const queries = useQueries({ queries: (favorites ?? []).map((id) => plantQueries.detail(String(id))) })

  if (!favorites || queries.some((query) => query.isPending)) return <Loading />

  // 404 = la planta se borró del catálogo: se omite. Cualquier otro error sí se avisa.
  const failed = queries.filter((q) => !q.data && !(q.error instanceof ApiError && q.error.status === 404))
  if (failed.length > 0) {
    return <LoadError message="No se pudo cargar" onRetry={() => failed.forEach((query) => query.refetch())} />
  }

  return (
    <FlatList
      data={queries.flatMap((query) => query.data ?? [])}
      keyExtractor={(plant) => String(plant.id)}
      renderItem={({ item }) => <PlantRow plant={item} />}
      contentContainerStyle={styles.list}
      ListEmptyComponent={
        <StateView
          icon="heart-outline"
          color={colors.favorite}
          bg={colors.dangerSoft}
          title="Toca el corazón de una planta para guardarla aquí"
        />
      }
    />
  )
}

const styles = StyleSheet.create({ list: { flexGrow: 1, padding: 16, paddingBottom: 24 } })
