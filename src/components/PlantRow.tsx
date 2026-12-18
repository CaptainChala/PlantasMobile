import { Link } from 'expo-router'
import { Image, Pressable, StyleSheet, Text, View } from 'react-native'
import { formatCLP } from '../lib/format'
import type { Plant } from '../types/types'
import { FavoriteButton } from './FavoriteButton'
import { colors } from './ui'

export function PlantRow({ plant }: { plant: Plant }) {
  return (
    <View style={styles.row}>
      {/* Link manda el id en la URL; asChild hace que el toque lo reciba el Pressable */}
      <Link href={{ pathname: '/plant/[id]', params: { id: plant.id } }} asChild>
        <Pressable style={styles.link}>
          {plant.photos.length > 0 ? (
            <Image source={{ uri: plant.photos[0].image }} style={styles.photo} />
          ) : (
            <View style={[styles.photo, styles.noPhoto]} />
          )}
          <View style={styles.info}>
            <Text style={styles.name}>{plant.name}</Text>
            <Text>{formatCLP(plant.price)}</Text>
            {!plant.is_available && <Text style={styles.unavailable}>No disponible</Text>}
          </View>
        </Pressable>
      </Link>
      <FavoriteButton plantId={plant.id} plantName={plant.name} />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingRight: 8 },
  link: { flex: 1, flexDirection: 'row', gap: 12, padding: 16, alignItems: 'center' },
  photo: { width: 64, height: 64, borderRadius: 8 },
  noPhoto: { backgroundColor: '#e7efe2' },
  info: { flex: 1, gap: 2 },
  name: { fontSize: 18, fontWeight: '700' },
  unavailable: { color: colors.red },
})
