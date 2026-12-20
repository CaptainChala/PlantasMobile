import Ionicons from '@expo/vector-icons/Ionicons'
import { Link } from 'expo-router'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { formatCLP } from '../lib/format'
import type { Plant } from '../types/types'
import { FavoriteButton } from './FavoriteButton'
import { card, colors, font } from './theme'

export function PlantRow({ plant }: { plant: Plant }) {
  return (
    <View style={styles.card}>
      {/* Link manda el id en la URL; asChild hace que el toque lo reciba el Pressable */}
      <Link href={{ pathname: '/plant/[id]', params: { id: plant.id } }} asChild>
        <Pressable style={styles.link}>
          {plant.photos.length > 0 ? (
            <Image source={{ uri: plant.photos[0].image }} resizeMode="cover" style={styles.photo} />
          ) : (
            <View style={[styles.photo, styles.noPhoto]}>
              <Ionicons name="leaf-outline" size={30} color={colors.primary} />
            </View>
          )}
          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={2}>
              {plant.name}
            </Text>
            <Text style={[styles.price, !plant.is_available && styles.muted]}>{formatCLP(plant.price)}</Text>
            {!plant.is_available && <Text style={styles.pill}>No disponible</Text>}
          </View>
        </Pressable>
      </Link>
      <FavoriteButton plantId={plant.id} plantName={plant.name} />
    </View>
  )
}

const styles = StyleSheet.create({
  card: { ...card, flexDirection: 'row', alignItems: 'center', paddingRight: 4, marginBottom: 10 },
  link: { flex: 1, flexDirection: 'row', gap: 12, padding: 10, alignItems: 'center' },
  photo: { width: 76, height: 76, borderRadius: 8 },
  noPhoto: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primarySoftBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: 2, alignItems: 'flex-start' },
  name: { ...font.label, color: colors.text },
  price: { ...font.price, color: colors.primary, fontVariant: ['tabular-nums'] },
  muted: { color: colors.textMuted },
  pill: {
    ...font.tag,
    color: colors.danger,
    backgroundColor: colors.dangerSoft,
    borderRadius: 999,
    overflow: 'hidden', // iOS no recorta el fondo de un Text sin esto
    paddingVertical: 3,
    paddingHorizontal: 10,
    marginTop: 4,
  },
})
