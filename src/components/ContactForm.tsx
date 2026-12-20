import Ionicons from '@expo/vector-icons/Ionicons'
import { useState } from 'react'
import { Alert, Linking, StyleSheet, Text, View } from 'react-native'
import { WHATSAPP_NUMBER } from '../lib/config'
import { whatsappLink } from '../lib/format'
import { contactSchema, fieldErrors } from '../lib/schemas'
import { card, colors, font } from './theme'
import { Button, Field } from './ui'

export function ContactForm({ plantName }: { plantName: string }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('¿Está disponible?')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const send = async () => {
    const result = contactSchema.safeParse({ name, message })
    setErrors(result.success ? {} : fieldErrors(result.error))
    if (!result.success) return
    try {
      await Linking.openURL(whatsappLink(WHATSAPP_NUMBER, plantName, result.data.name, result.data.message))
    } catch {
      Alert.alert('No se pudo abrir WhatsApp')
    }
  }

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Consultar</Text>
      {WHATSAPP_NUMBER ? (
        <>
          <Field
            label="Tu nombre"
            value={name}
            onChangeText={setName}
            error={errors.name}
            placeholder="Ej: Ana"
            autoComplete="name"
          />
          <Field label="Mensaje" value={message} onChangeText={setMessage} error={errors.message} multiline />
          <Button title="Consultar por WhatsApp" icon="logo-whatsapp" onPress={send} />
        </>
      ) : (
        <View style={styles.soon}>
          <Ionicons name="logo-whatsapp" size={24} color={colors.primary} />
          <Text style={styles.soonText}>Pronto podrás consultar por WhatsApp.</Text>
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { ...card, marginTop: 24, paddingVertical: 20, paddingHorizontal: 16, gap: 16 },
  title: { ...font.section, color: colors.text },
  soon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.primarySoft,
    borderRadius: 12,
    padding: 16,
  },
  soonText: { flex: 1, fontSize: 16, color: colors.text },
})
