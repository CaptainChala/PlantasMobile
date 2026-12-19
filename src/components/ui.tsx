import Ionicons from '@expo/vector-icons/Ionicons'
import { type ComponentProps, type ReactNode, useState } from 'react'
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
  type ViewStyle,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useHeaderHeight } from 'expo-router/react-navigation'
import { ApiError } from '../api/plants'
import { errorMessage } from '../lib/errors'
import { colors, font } from './theme'

export type IconName = ComponentProps<typeof Ionicons>['name']

type ButtonProps = {
  title: string
  onPress: () => void
  icon?: IconName
  disabled?: boolean
  /** Muestra un spinner en lugar del ícono; el texto lo pasa la pantalla ("Guardando…"). */
  loading?: boolean
  kind?: 'primary' | 'secondary' | 'danger'
}

const textColor = { primary: colors.surface, secondary: colors.primary, danger: colors.danger }

export function Button({ title, onPress, icon, disabled, loading, kind = 'primary' }: ButtonProps) {
  const grey = disabled && !loading && kind === 'primary'
  const color = grey ? colors.textMuted : textColor[kind]
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        styles[kind],
        pressed && kind === 'primary' && styles.pressed,
        grey ? styles.disabledPrimary : loading ? styles.loading : disabled && styles.dimmed,
      ]}
    >
      {loading ? <ActivityIndicator color={color} /> : icon && <Ionicons name={icon} size={20} color={color} />}
      <Text style={[styles.buttonText, { color }]}>{title}</Text>
    </Pressable>
  )
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  const [focused, setFocused] = useState(false)
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.textMuted}
        {...input}
        onFocus={(event) => {
          setFocused(true)
          input.onFocus?.(event)
        }}
        onBlur={(event) => {
          setFocused(false)
          input.onBlur?.(event)
        }}
        style={[
          styles.input,
          input.multiline && styles.multiline,
          focused && styles.inputFocus,
          error ? styles.inputError : null,
          input.editable === false && styles.inputDisabled,
        ]}
      />
      {error && (
        <View style={styles.fieldError}>
          <Ionicons name="alert-circle-outline" size={20} color={colors.danger} />
          <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.errorText}>
            {error}
          </Text>
        </View>
      )}
    </View>
  )
}

/** Error general de un formulario, justo antes del botón principal. */
export function ErrorBanner({ error }: { error: Error }) {
  return (
    <View style={styles.banner}>
      <Ionicons
        name={error instanceof ApiError ? 'alert-circle-outline' : 'wifi-outline'}
        size={22}
        color={colors.danger}
      />
      <Text accessibilityRole="alert" style={[styles.errorText, styles.bannerText]}>
        {errorMessage(error)}
      </Text>
    </View>
  )
}

/** Estado que ocupa la pantalla: vacío, error. */
export function StateView(props: { icon: IconName; color: string; bg: string; title: string; children?: ReactNode }) {
  return (
    <View style={styles.state}>
      <View style={[styles.stateCircle, { backgroundColor: props.bg }]}>
        <Ionicons name={props.icon} size={32} color={props.color} />
      </View>
      <Text style={styles.stateTitle}>{props.title}</Text>
      {props.children}
    </View>
  )
}

export function Loading() {
  return (
    <View style={styles.state}>
      <ActivityIndicator size="large" color={colors.primary} accessibilityLabel="Cargando" />
    </View>
  )
}

export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <StateView icon="cloud-offline-outline" color={colors.danger} bg={colors.dangerSoft} title={message}>
      <Button title="Reintentar" icon="refresh" onPress={onRetry} />
    </StateView>
  )
}

/** Pantalla con inputs: hace scroll y el teclado no tapa el campo. */
export function FormScroll({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { bottom } = useSafeAreaInsets()
  return (
    <KeyboardAvoidingView behavior="padding" keyboardVerticalOffset={useHeaderHeight()} style={styles.flex}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.scroll, { paddingBottom: 28 + bottom }, style]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  scroll: { paddingHorizontal: 16, paddingTop: 20, gap: 20 },
  button: {
    minHeight: 52,
    paddingHorizontal: 20,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.primarySoft },
  danger: { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.danger },
  pressed: { backgroundColor: colors.primaryPressed },
  disabledPrimary: { backgroundColor: colors.disabledBg },
  loading: { opacity: 0.75 },
  dimmed: { opacity: 0.55 },
  buttonText: { ...font.label },
  label: { ...font.label, color: colors.text, marginBottom: 8 },
  input: {
    minHeight: 52,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    backgroundColor: colors.surface,
    paddingHorizontal: 16,
    fontSize: 16,
    color: colors.text,
  },
  multiline: { minHeight: 104, paddingVertical: 14, lineHeight: 24, textAlignVertical: 'top' },
  inputFocus: { borderWidth: 2, borderColor: colors.primary },
  inputError: { borderWidth: 2, borderColor: colors.danger },
  inputDisabled: {
    backgroundColor: colors.disabledInputBg,
    borderColor: colors.disabledInputBorder,
    color: colors.textMuted,
  },
  fieldError: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8 },
  errorText: { flex: 1, fontSize: 16, color: colors.danger },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.dangerSoft,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  bannerText: { fontWeight: '500' },
  state: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
    paddingHorizontal: 32,
    paddingBottom: 80, // sube el estado ópticamente
  },
  stateCircle: { width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' },
  stateTitle: { ...font.header, color: colors.text, textAlign: 'center' },
})
