import { useCallback, useState } from 'react'
import { tokenStorage } from '../api/client.js'

const EMAIL_KEY = 'account-email'

/** Owns the session token; credential form state stays in LoginScreen. */

export function useAuth({ onError, onNotice } = {}) {
  const [token, setToken] = useState(tokenStorage.get)
  // The JWT carries only the user id, so the login email is remembered
  // locally for the sidebar account row; sessions from before this
  // simply have no email to show until the next login.
  const [email, setEmail] = useState(() => localStorage.getItem(EMAIL_KEY) || '')

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    localStorage.removeItem(EMAIL_KEY)
    setToken('')
    setEmail('')
  }, [])

  const authenticate = useCallback(async (authService, mode, email, password) => {
    onError?.('')
    try {
      const data = mode === 'register'
        ? await authService.register(email, password)
        : await authService.login(email, password)
      if (!data.access_token) {
        // Registration created a pending account: no token until the
        // admin approves. Show it as a notice, not an error.
        onNotice?.(data.message
          || 'החשבון נוצר וממתין לאישור מנהל המערכת.')
        return
      }
      tokenStorage.set(data.access_token)
      setToken(data.access_token)
      const normalized = email.trim().toLowerCase()
      localStorage.setItem(EMAIL_KEY, normalized)
      setEmail(normalized)
    } catch (e) {
      onError?.(e.message)
    }
  }, [onError, onNotice])

  const authenticateWithGoogle = useCallback(async (authService, credential) => {
    onError?.('')
    const data = await authService.googleLogin(credential)
    tokenStorage.set(data.access_token)
    setToken(data.access_token)
    const normalized = (data.email || '').trim().toLowerCase()
    if (normalized) {
      localStorage.setItem(EMAIL_KEY, normalized)
      setEmail(normalized)
    }
  }, [onError])

  return { token, email, authenticate, authenticateWithGoogle,
           logout: clearSession, clearSession }
}
