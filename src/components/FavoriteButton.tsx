import { Pressable, StyleSheet, Text } from 'react-native'
import { useFavorites } from '../hooks/useFavorites'
import { colors } from './ui'

export function FavoriteButton({ plantId, plantName }: { plantId: number; plantName: string }) {
  const { favorites, toggle } = useFavorites()
  const isFavorite = favorites?.includes(plantId) ?? false
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Favorita: ${plantName}`}
      accessibilityState={{ selected: isFavorite }}
      onPress={() => toggle(plantId)}
      style={styles.button}
    >
      <Text style={styles.heart}>{isFavorite ? '♥' : '♡'}</Text>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  heart: { fontSize: 28, color: colors.red },
})
