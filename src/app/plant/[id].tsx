import Ionicons from '@expo/vector-icons/Ionicons'
import { useQuery } from '@tanstack/react-query'
import { router, Stack, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { Image, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import { plantQueries } from '../../api/plants'
import { ContactForm } from '../../components/ContactForm'
import { FavoriteButton } from '../../components/FavoriteButton'
import { card, colors, font } from '../../components/theme'
import { Button, FormScroll, LoadError, Loading } from '../../components/ui'
import { useSession } from '../../hooks/useSession'
import { formatCLP } from '../../lib/format'
import type { Plant } from '../../types/types'

// El nombre del archivo [id] es el dato que llega en la URL.
export default function PlantDetail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { data, isPending, refetch } = useQuery(plantQueries.detail(id))
  const { token } = useSession()

  if (isPending) return <Loading />
  if (!data) return <LoadError message="No se pudo cargar la planta" onRetry={() => refetch()} />

  return (
    // Sin padding arriba ni a los lados: la galería llega a los bordes.
    <FormScroll style={styles.scroll}>
      <Stack.Screen options={{ title: data.name }} />
      {data.photos.length > 0 && <Gallery plant={data} />}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.name}>{data.name}</Text>
          <FavoriteButton plantId={data.id} plantName={data.name} />
        </View>
        <Text style={[styles.price, !data.is_available && styles.muted]}>{formatCLP(data.price)}</Text>
        {data.description !== '' && <Text style={[styles.text, styles.description]}>{data.description}</Text>}
        {data.care !== '' && (
          <View style={styles.care}>
            <View style={styles.careHeader}>
              <Ionicons name="leaf-outline" size={22} color={colors.primary} />
              <Text style={styles.section}>Cuidados</Text>
            </View>
            <Text style={styles.text}>{data.care}</Text>
          </View>
        )}
        {token && (
          <View style={styles.edit}>
            <Button
              title="Editar planta"
              kind="secondary"
              icon="create-outline"
              onPress={() => router.push({ pathname: '/plant/form', params: { id } })}
            />
          </View>
        )}
        {data.is_available ? (
          <ContactForm plantName={data.name} />
        ) : (
          <View style={styles.unavailable} accessible accessibilityRole="text">
            <Ionicons name="information-circle-outline" size={24} color={colors.danger} />
            <Text style={styles.unavailableText}>No disponible</Text>
          </View>
        )}
      </View>
    </FormScroll>
  )
}

function Gallery({ plant }: { plant: Plant }) {
  const { width } = useWindowDimensions()
  const [page, setPage] = useState(0)
  const total = plant.photos.length
  return (
    <View>
      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(event) => setPage(Math.round(event.nativeEvent.contentOffset.x / width))}
      >
        {plant.photos.map((photo, i) => (
          <Image
            key={photo.id}
            source={{ uri: photo.image }}
            resizeMode="cover"
            accessibilityLabel={`${plant.name}, foto ${i + 1} de ${total}`}
            style={{ width, height: 340 }}
          />
        ))}
      </ScrollView>
      {total > 1 && (
        <>
          <Text style={styles.counter}>
            {page + 1} / {total}
          </Text>
          <View style={styles.dots}>
            {plant.photos.map((photo, i) => (
              <View key={photo.id} style={[styles.dot, i === page && styles.dotActive]} />
            ))}
          </View>
          <View style={styles.hint}>
            <Ionicons name="swap-horizontal-outline" size={20} color={colors.textMuted} />
            <Text style={styles.hintText}>{total} fotos · desliza para verlas</Text>
          </View>
        </>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  scroll: { paddingTop: 0, paddingHorizontal: 0, gap: 0 },
  content: { paddingTop: 20, paddingHorizontal: 16 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  name: { ...font.title, flex: 1, color: colors.text },
  price: { ...font.priceLg, color: colors.primary, marginTop: 2, fontVariant: ['tabular-nums'] },
  muted: { color: colors.textMuted },
  text: { ...font.body, color: colors.text },
  description: { marginTop: 12 },
  care: { ...card, marginTop: 20, padding: 16, gap: 8 },
  careHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  section: { ...font.section, color: colors.text },
  edit: { marginTop: 20 },
  unavailable: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderRadius: 16,
    backgroundColor: colors.dangerSoft,
  },
  unavailableText: { ...font.section, color: colors.danger },
  counter: {
    position: 'absolute',
    top: 12,
    right: 12,
    ...font.tag,
    color: colors.surface,
    backgroundColor: colors.photoBadgeBg,
    borderRadius: 999,
    overflow: 'hidden',
    paddingVertical: 4,
    paddingHorizontal: 10,
    fontVariant: ['tabular-nums'],
  },
  // 340 de foto − 20 de margen: los puntos quedan sobre la foto, no sobre el texto de abajo.
  dots: { position: 'absolute', top: 320, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.55)' },
  dotActive: { width: 20, backgroundColor: colors.surface },
  hint: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16 },
  hintText: { ...font.help, color: colors.textMuted },
})
