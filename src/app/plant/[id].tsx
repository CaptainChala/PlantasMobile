import { useQuery } from '@tanstack/react-query'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { plantQueries } from '../../api/plants'
import { ContactForm } from '../../components/ContactForm'
import { FavoriteButton } from '../../components/FavoriteButton'
import { Button, colors, FormScroll, LoadError, Loading } from '../../components/ui'
import { useSession } from '../../hooks/useSession'
import { formatCLP } from '../../lib/format'

// El nombre del archivo [id] es el dato que llega en la URL.
export default function PlantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, isPending, refetch } = useQuery(plantQueries.detail(id))
  const { token } = useSession()
  const { width } = useWindowDimensions()

  if (isPending) return <Loading />
  if (!data) return <LoadError message="No se pudo cargar la planta" onRetry={() => refetch()} />

  return (
    <FormScroll>
      <Stack.Screen options={{ title: data.name }} />
      {data.photos.length > 0 && (
        <ScrollView horizontal pagingEnabled showsHorizontalScrollIndicator={false} style={styles.gallery}>
          {data.photos.map((photo, i) => (
            <Image
              key={photo.id}
              source={{ uri: photo.image }}
              accessibilityLabel={`${data.name}, foto ${i + 1} de ${data.photos.length}`}
              style={{ width, height: width }}
            />
          ))}
        </ScrollView>
      )}
      {data.photos.length > 1 && <Text style={styles.hint}>{data.photos.length} fotos · desliza para verlas</Text>}
      <View style={styles.titleRow}>
        <Text style={styles.name}>{data.name}</Text>
        <FavoriteButton plantId={data.id} plantName={data.name} />
      </View>
      <Text style={styles.price}>{formatCLP(data.price)}</Text>
      {data.description !== '' && <Text style={styles.text}>{data.description}</Text>}
      {data.care !== '' && (
        <View>
          <Text style={styles.subtitle}>Cuidados</Text>
          <Text style={styles.text}>{data.care}</Text>
        </View>
      )}
      {token && (
        <Button
          title="Editar planta"
          kind="plain"
          onPress={() => router.push({ pathname: '/plant/form', params: { id } })}
        />
      )}
      {data.is_available ? (
        <ContactForm plantName={data.name} />
      ) : (
        <Text style={styles.unavailable}>No disponible</Text>
      )}
    </FormScroll>
  )
}

const styles = StyleSheet.create({
  // Anula el padding de FormScroll para que la foto llegue a los bordes.
  gallery: { margin: -16, marginBottom: 0 },
  hint: { textAlign: 'center', color: '#556' },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name: { flex: 1, fontSize: 24, fontWeight: '700' },
  price: { fontSize: 20, fontWeight: '700', color: colors.green },
  subtitle: { fontSize: 16, fontWeight: '700' },
  text: { fontSize: 16, lineHeight: 22 },
  unavailable: { color: colors.red, fontSize: 16, fontWeight: '700' },
})
