import type { ReactNode } from 'react'
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native'
import { useHeaderHeight } from 'expo-router/react-navigation'

export const colors = { green: '#2f6b3a', red: '#b00020', border: '#8a9a8a' }

type ButtonProps = { title: string; onPress: () => void; disabled?: boolean; kind?: 'primary' | 'plain' | 'danger' }

export function Button({ title, onPress, disabled, kind = 'primary' }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.button, kind === 'primary' && styles.primaryBox, disabled && styles.disabled]}
    >
      <Text style={[styles.buttonText, styles[kind]]}>{title}</Text>
    </Pressable>
  )
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor="#667"
        style={[styles.input, input.multiline && styles.multiline, error ? styles.inputError : null]}
        {...input}
      />
      {error && <ErrorText>{error}</ErrorText>}
    </View>
  )
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="alert" style={styles.danger}>
      {children}
    </Text>
  )
}

export function Loading() {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" accessibilityLabel="Cargando" />
    </View>
  )
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <View style={styles.center}>
      <Text>{message}</Text>
      <Button title="Reintentar" kind="plain" onPress={onRetry} />
    </View>
  )
}

/** Pantalla con inputs: hace scroll y el teclado no tapa el campo. */
export function FormScroll({ children }: { children: ReactNode }) {
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={useHeaderHeight()} style={styles.flex}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  scroll: { padding: 16, paddingBottom: 64, gap: 12 },
  button: { minHeight: 48, paddingHorizontal: 16, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  primaryBox: { backgroundColor: colors.green },
  disabled: { opacity: 0.5 },
  buttonText: { fontSize: 16, fontWeight: '700' },
  primary: { color: '#fff' },
  plain: { color: colors.green },
  danger: { color: colors.red },
  field: { gap: 4 },
  label: { fontWeight: '700' },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 16,
    color: '#000',
  },
  multiline: { minHeight: 96, paddingVertical: 12, textAlignVertical: 'top' },
  inputError: { borderColor: colors.red },
})
