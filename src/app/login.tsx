import Ionicons from '@expo/vector-icons/Ionicons'
import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { colors } from '../components/theme'
import { Button, ErrorBanner, Field, FormScroll } from '../components/ui'
import { useSession } from '../hooks/useSession'

export default function Login() {
  const { login } = useSession()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const submit = useMutation({
    mutationFn: () => login(username.trim(), password),
    onSuccess: () => router.dismissTo('/'),
  })

  return (
    <FormScroll style={styles.screen}>
      <View style={styles.intro}>
        <View style={styles.lock}>
          <Ionicons name="lock-closed-outline" size={26} color={colors.primary} />
        </View>
        <Text style={styles.introText}>Acceso solo para la tienda.</Text>
      </View>
      <Field
        label="Usuario"
        value={username}
        onChangeText={setUsername}
        editable={!submit.isPending}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
      />
      <Field
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        editable={!submit.isPending}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
      />
      {submit.error && <ErrorBanner error={submit.error} />}
      <Button
        title={submit.isPending ? 'Entrando…' : 'Entrar'}
        loading={submit.isPending}
        disabled={!username.trim() || !password}
        onPress={() => submit.mutate()}
      />
    </FormScroll>
  )
}

const styles = StyleSheet.create({
  screen: { paddingTop: 28 },
  intro: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  lock: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  introText: { flex: 1, fontSize: 16, color: colors.textMuted },
})
