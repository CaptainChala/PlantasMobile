import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, StyleSheet } from 'react-native'
import { useFavorites } from '../hooks/useFavorites'
import { colors } from './theme'

export function FavoriteButton({ plantId, plantName }: { plantId: number; plantName: string }) {
  const { favorites, toggle } = useFavorites()
  const isFavorite = favorites?.includes(plantId) ?? false
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? `Quitar ${plantName} de favoritas` : `Guardar ${plantName} en favoritas`}
      onPress={() => toggle(plantId)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={26}
        color={isFavorite ? colors.favorite : colors.text}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  button: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: colors.dangerSoft },
})
