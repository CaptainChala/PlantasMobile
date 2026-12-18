import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as ImagePicker from 'expo-image-picker'
import { Redirect, router, Stack, useLocalSearchParams } from 'expo-router'
import { useRef, useState } from 'react'
import { Alert, Image, Keyboard, Pressable, StyleSheet, Switch, Text, View } from 'react-native'
import { ApiError, deletePhoto, deletePlant, plantQueries, savePlant, uploadPhoto } from '../../api/plants'
import { Button, colors, ErrorText, Field, FormScroll, LoadError, Loading } from '../../components/ui'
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
      Alert.alert('Tu sesión terminó', 'Entra de nuevo para seguir.')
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
      Alert.alert('Sin acceso a la cámara', 'Puedes darlo en los ajustes del teléfono, o elegir fotos de la galería.')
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
      <View style={styles.photos}>
        {photos.map((photo) => (
          <PhotoThumb
            key={photo.id}
            uri={photo.image}
            disabled={isBusy}
            onRemove={() => confirm('¿Borrar esta foto?', () => removePhoto.mutate(photo.id))}
          />
        ))}
        {newPhotos.map((uri) => (
          <PhotoThumb
            key={uri}
            uri={uri}
            disabled={isBusy}
            onRemove={() => setNewPhotos((current) => current.filter((pending) => pending !== uri))}
          />
        ))}
      </View>
      <View style={styles.photoActions}>
        <Button title="Tomar foto" kind="plain" disabled={isBusy} onPress={takePhoto} />
        <Button title="Elegir de galería" kind="plain" disabled={isBusy} onPress={pickPhotos} />
      </View>
      <Field label="Nombre" value={name} onChangeText={setName} error={errors.name} />
      <Field label="Precio" value={price} onChangeText={setPrice} error={errors.price} keyboardType="number-pad" />
      <Field label="Descripción" value={description} onChangeText={setDescription} multiline />
      <Field label="Cuidados" value={care} onChangeText={setCare} placeholder="Riego, luz, maceta…" multiline />
      <View style={styles.switchRow}>
        <Text style={styles.switchLabel}>Disponible</Text>
        <Switch accessibilityLabel="Disponible" value={isAvailable} onValueChange={setIsAvailable} />
      </View>
      {error && <ErrorText>{errorMessage(error)}</ErrorText>}
      <Button title={save.isPending ? 'Guardando…' : 'Guardar'} disabled={isBusy} onPress={submit} />
      {plant && (
        <Button
          title="Borrar planta"
          kind="danger"
          disabled={isBusy}
          onPress={() => confirm(`¿Borrar ${plant.name}?`, () => removePlant.mutate(String(plant.id)))}
        />
      )}
    </FormScroll>
  )
}

function PhotoThumb({ uri, disabled, onRemove }: { uri: string; disabled: boolean; onRemove: () => void }) {
  return (
    <View>
      <Image source={{ uri }} style={styles.thumb} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Quitar foto"
        disabled={disabled}
        hitSlop={8}
        onPress={onRemove}
        style={styles.remove}
      >
        <Text style={styles.removeText}>×</Text>
      </Pressable>
    </View>
  )
}

const styles = StyleSheet.create({
  photos: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  photoActions: { flexDirection: 'row', justifyContent: 'space-around' },
  thumb: { width: 96, height: 96, borderRadius: 8 },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.red,
  },
  removeText: { color: '#fff', fontSize: 20, lineHeight: 24, fontWeight: '700' },
  switchRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 48 },
  switchLabel: { fontWeight: '700' },
})
