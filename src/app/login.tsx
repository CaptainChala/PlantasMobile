import { useMutation } from '@tanstack/react-query'
import { router } from 'expo-router'
import { useState } from 'react'
import { Button, ErrorText, Field, FormScroll } from '../components/ui'
import { useSession } from '../hooks/useSession'
import { errorMessage } from '../lib/errors'

export default function Login() {
  const { login } = useSession()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const submit = useMutation({
    mutationFn: () => login(username.trim(), password),
    onSuccess: () => router.dismissTo('/'),
  })

  return (
    <FormScroll>
      <Field
        label="Usuario"
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
      />
      <Field
        label="Contraseña"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoComplete="current-password"
      />
      {submit.error && <ErrorText>{errorMessage(submit.error)}</ErrorText>}
      <Button
        title={submit.isPending ? 'Entrando…' : 'Entrar'}
        disabled={submit.isPending || !username.trim() || !password}
        onPress={() => submit.mutate()}
      />
    </FormScroll>
  )
}
