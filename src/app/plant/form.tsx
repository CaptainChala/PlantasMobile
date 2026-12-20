import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router'
import { useRef, useState } from 'react'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Alert, Image, Keyboard, Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import {
  ApiError,
  deletePhoto,
  deletePlant,
  identifyPlant,
  plantQueries,
  savePlant,
  uploadPhoto,
} from '../../api/plants'
import { card, colors, font } from '../../components/theme'
import { Button, ErrorBanner, Field, FormScroll, LoadError, Loading } from '../../components/ui'
import { useSession } from '../../hooks/useSession'
import { errorMessage } from '../../lib/errors'
import { fieldErrors, plantSchema, type PlantValues } from '../../lib/schemas'
import type { Plant } from '../../types/types'

/** Sin `id` crea una planta; con `id` la edita. */
export default function PlantFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>()
  const session = useSession()
  const query = useQuery({ ...plantQueries.detail(id ?? ''), enabled: !!id })

  if (session.isPending) return <Loading />
  if (!session.token) return <Redirect href="/login" />
  if (!id) return <PlantForm token={session.token} />
  if (query.isPending) return <Loading />
  if (!query.data) return <LoadError message="No se pudo cargar la planta" onRetry={() => query.refetch()} />
  return <PlantForm token={session.token} plant={query.data} />
}

const pickerOptions: ImagePicker.ImagePickerOptions = {
  mediaTypes: ['images'],
  quality: 0.7,
  // iPhone guarda en HEIC y el servidor no lo lee: se pide JPEG.
  preferredAssetRepresentationMode: ImagePicker.UIImagePickerPreferredAssetRepresentationMode.Compatible,
}

function PlantForm({ token, plant }: { token: string; plant?: Plant }) {
  const queryClient = useQueryClient()
  const { logout } = useSession()
  const [name, setName] = useState(plant?.name ?? '')
  const [price, setPrice] = useState(plant ? String(plant.price) : '')
  const [description, setDescription] = useState(plant?.description ?? '')
  const [care, setCare] = useState(plant?.care ?? '')
  const [isAvailable, setIsAvailable] = useState(plant?.is_available ?? true)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [photos, setPhotos] = useState(plant?.photos ?? [])
  const [newPhotos, setNewPhotos] = useState<string[]>([])
  // Si la planta se crea pero falla una foto, el reintento debe editarla y no crear otra igual.
  const savedId = useRef(plant && String(plant.id))

  const refreshCatalog = () => queryClient.invalidateQueries({ queryKey: plantQueries.all() })

  const onError = (error: Error) => {
    if (error instanceof ApiError && error.status === 401) {
      Alert.alert('Tu sesión terminó', 'Entra de nuevo para seguir.', [{ text: 'Aceptar' }])
      void logout()
    }
  }

  const save = useMutation({
    mutationFn: async (values: PlantValues) => {
      const saved = await savePlant(token, savedId.current, values)
      savedId.current = String(saved.id)
      for (const uri of newPhotos) {
        const photo = await uploadPhoto(token, savedId.current, uri)
        // Cada foto subida sale de pendientes al tiro: un reintento no la duplica.
        setPhotos((current) => [...current, photo])
        setNewPhotos((current) => current.filter((pending) => pending !== uri))
      }
    },
    onSuccess: () => router.back(),
    onError,
    // También si falla: la planta pudo alcanzar a guardarse.
    onSettled: () => void refreshCatalog(),
  })

  const removePhoto = useMutation({
    mutationFn: (photoId: number) => deletePhoto(token, photoId),
    onSuccess: (_, photoId) => {
      setPhotos((current) => current.filter((photo) => photo.id !== photoId))
      void refreshCatalog()
    },
    onError,
  })

  const removePlant = useMutation({
    mutationFn: (plantId: string) => deletePlant(token, plantId),
    onSuccess: () => {
      router.dismissTo('/')
      // Solo las listas: volver a pedir el detalle de algo borrado daría 404.
      void queryClient.invalidateQueries({ queryKey: plantQueries.lists() })
    },
    onError,
  })

  const identify = useMutation({
    mutationFn: (uri: string) => identifyPlant(token, uri),
    onSuccess: (match) =>
      Alert.alert(`¿Es ${match.name}?`, `${match.scientific_name} · ${Math.round(match.score * 100)}% de coincidencia`, [
        { text: 'No', style: 'cancel' },
        { text: 'Usar nombre', onPress: () => setName(match.name) },
      ]),
    onError: (error) =>
      error instanceof ApiError && error.status === 401
        ? onError(error)
        : Alert.alert('Sin sugerencia', errorMessage(error), [{ text: 'Aceptar' }]),
  })

  const isBusy = save.isPending || removePhoto.isPending || removePlant.isPending
  const error = save.error ?? removePhoto.error ?? removePlant.error

  const submit = () => {
    const result = plantSchema.safeParse({ name, price, description, care, is_available: isAvailable })
    setErrors(result.success ? {} : fieldErrors(result.error))
    if (result.success) save.mutate(result.data)
  }

  const addPhotos = (result: ImagePicker.ImagePickerResult) => {
    if (result.canceled) return
    const uris = result.assets.map((asset) => asset.uri)
    setNewPhotos((current) => [...new Set([...current, ...uris])])
  }

  const pickPhotos = async () => {
    Keyboard.dismiss() // si queda abierto tapa el botón "Listo" de la galería
    addPhotos(await ImagePicker.launchImageLibraryAsync({ ...pickerOptions, allowsMultipleSelection: true }))
  }

  const takePhoto = async () => {
    Keyboard.dismiss()
    const { granted } = await ImagePicker.requestCameraPermissionsAsync()
    if (!granted) {
      Alert.alert('Sin acceso a la cámara', 'Puedes darlo en los ajustes del teléfono, o elegir fotos de la galería.', [
        { text: 'Aceptar' },
      ])
      return
    }
    addPhotos(await ImagePicker.launchCameraAsync(pickerOptions))
  }

  const confirm = (title: string, onAccept: () => void) =>
    Alert.alert(title, 'No se puede deshacer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Borrar', style: 'destructive', onPress: onAccept },
    ])

  return (
    <FormScroll>
      <Stack.Screen options={{ title: plant ? 'Editar planta' : 'Nueva planta' }} />
      <View style={styles.photoSection}>
        <Text style={styles.label}>Fotos</Text>
        {photos.length + newPhotos.length > 0 ? (
          <View style={styles.photos}>
            {photos.map((photo, i) => (
              <PhotoThumb
                key={photo.id}
                uri={photo.image}
                cover={i === 0}
                disabled={isBusy}
                onRemove={() => confirm('¿Borrar esta foto?', () => removePhoto.mutate(photo.id))}
              />
            ))}
            {newPhotos.map((uri, i) => (
              <PhotoThumb
                key={uri}
                uri={uri}
                cover={photos.length === 0 && i === 0}
                disabled={isBusy}
                onRemove={() => setNewPhotos((current) => current.filter((pending) => pending !== uri))}
              />
            ))}
          </View>
        ) : (
          <View style={styles.noPhotos}>
            <Ionicons name="images-outline" size={24} color={colors.textMuted} />
            <Text style={styles.noPhotosText}>Sin fotos todavía</Text>
          </View>
        )}
        <View style={styles.photoActions}>
          <Button title="Tomar foto" kind="secondary" icon="camera-outline" disabled={isBusy} onPress={takePhoto} />
          <Button
            title="Elegir de galería"
            kind="secondary"
            icon="images-outline"
            disabled={isBusy}
            onPress={pickPhotos}
          />
          {/* Solo con fotos nuevas: las ya subidas son de una planta que ya tiene nombre. */}
          {newPhotos.length > 0 && (
            <Button
              title="Sugerir nombre"
              kind="secondary"
              icon="sparkles-outline"
              loading={identify.isPending}
              disabled={isBusy}
              onPress={() => identify.mutate(newPhotos[0])}
            />
          )}
        </View>
      </View>
      <Field
        label="Nombre"
        value={name}
        onChangeText={setName}
        error={errors.name}
        editable={!isBusy}
        placeholder="Ej: Monstera deliciosa"
      />
      <Field
        label="Precio"
        value={price}
        onChangeText={setPrice}
        error={errors.price}
        editable={!isBusy}
        keyboardType="number-pad"
        placeholder="$15.000"
      />
      <Field label="Descripción" value={description} onChangeText={setDescription} editable={!isBusy} multiline />
      <Field
        label="Cuidados"
        value={care}
        onChangeText={setCare}
        editable={!isBusy}
        placeholder="Riego, luz, maceta…"
        multiline
      />
      <View style={[styles.switchCard, isBusy && styles.dimmed]}>
        <Text style={styles.label}>Disponible</Text>
        <Switch
          accessibilityLabel="Disponible"
          value={isAvailable}
          onValueChange={setIsAvailable}
          disabled={isBusy}
          trackColor={{ true: colors.primary, false: colors.switchOff }}
          thumbColor={colors.surface}
        />
      </View>
      {error && <ErrorBanner error={error} />}
      <Button
        title={save.isPending ? 'Guardando…' : 'Guardar'}
        loading={save.isPending}
        disabled={isBusy}
        onPress={submit}
      />
      {plant && (
        <Button
          title="Borrar planta"
          kind="danger"
          icon="trash-outline"
          disabled={isBusy}
          onPress={() => confirm(`¿Borrar ${plant.name}?`, () => removePlant.mutate(String(plant.id)))}
        />
      )}
    </FormScroll>
  )
}

type ThumbProps = { uri: string; cover: boolean; disabled: boolean; onRemove: () => void }

function PhotoThumb({ uri, cover, disabled, onRemove }: ThumbProps) {
  return (
    <View>
      <Image source={{ uri }} resizeMode="cover" style={styles.thumb} />
      {cover && <Text style={styles.cover}>Portada</Text>}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quitar foto"
        disabled={disabled}
        onPress={onRemove}
        style={[styles.remove, disabled && styles.dimmed]}
      >
        <View style={styles.removeCircle}>
          <Ionicons name="close" size={16} color={colors.surface} />
        </View>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  photoSection: { gap: 8 },
  label: { ...font.label, color: colors.text },
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  noPhotos: {
    height: 104,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.inputBorder,
    borderRadius: 12,
  },
  noPhotosText: { fontSize: 16, color: colors.textMuted },
  photoActions: { marginTop: 4, gap: 8 },
  thumb: { width: 104, height: 104, borderRadius: 12 },
  cover: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    fontSize: 12,
    fontWeight: '700',
    color: colors.surface,
    backgroundColor: colors.photoBadgeBg,
    borderRadius: 999,
    overflow: 'hidden',
    paddingVertical: 2,
    paddingHorizontal: 8,
  },
  // Zona táctil de 48 con el círculo de 30 en la esquina de la foto.
  remove: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.text,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switchCard: {
    ...card,
    minHeight: 64,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  dimmed: { opacity: 0.55 },
})
