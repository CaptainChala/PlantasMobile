import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import * as SecureStore from 'expo-secure-store'
import * as api from '../api/plants'

const KEY = 'session-token'

const sessionQuery = queryOptions({
  queryKey: ['session'],
  queryFn: () => SecureStore.getItemAsync(KEY),
  staleTime: Infinity,
  gcTime: Infinity,
})

/** Sesión de la administradora. El token va en SecureStore (cifrado), no en AsyncStorage. */
export function useSession() {
  const queryClient = useQueryClient()
  const { data: token, isPending } = useQuery(sessionQuery)

  return {
    token: token ?? null,
    isPending,
    login: async (username: string, password: string) => {
      const newToken = await api.login(username, password)
      await SecureStore.setItemAsync(KEY, newToken)
      queryClient.setQueryData(sessionQuery.queryKey, newToken)
    },
    logout: async () => {
      await SecureStore.deleteItemAsync(KEY)
      queryClient.setQueryData(sessionQuery.queryKey, null)
    },
  }
}
