import { useState } from 'react'
import { Alert, Linking, StyleSheet, Text, View } from 'react-native'
import { WHATSAPP_NUMBER } from '../lib/config'
import { whatsappLink } from '../lib/format'
import { contactSchema, fieldErrors } from '../lib/schemas'
import { Button, Field } from './ui'

export function ContactForm({ plantName }: { plantName: string }) {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('¿Está disponible?')
  const [errors, setErrors] = useState<Record<string, string>>({})

  if (!WHATSAPP_NUMBER) return <Text>Pronto podrás consultar por WhatsApp.</Text>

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
    <View style={styles.form}>
      <Field label="Tu nombre" value={name} onChangeText={setName} error={errors.name} autoComplete="name" />
      <Field label="Mensaje" value={message} onChangeText={setMessage} error={errors.message} multiline />
      <Button title="Consultar por WhatsApp" onPress={send} />
    </View>
  )
}

const styles = StyleSheet.create({ form: { gap: 12 } })
