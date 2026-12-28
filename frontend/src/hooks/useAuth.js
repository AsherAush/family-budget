import { useCallback, useState } from 'react'
import { tokenStorage } from '../api/client.js'

/** Owns the session token; credential form state stays in LoginScreen. */
export function useAuth({ onError } = {}) {
  const [token, setToken] = useState(tokenStorage.get)

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    setToken('')
  }, [])

  const authenticate = useCallback(async (authService, mode, email, password) => {
    onError?.('')
    try {
      const data = mode === 'register'
        ? await authService.register(email, password)
        : await authService.login(email, password)
      tokenStorage.set(data.access_token)
      setToken(data.access_token)
    } catch (e) {
      onError?.(e.message)
    }
  }, [onError])

  return { token, authenticate, logout: clearSession, clearSession }
}
