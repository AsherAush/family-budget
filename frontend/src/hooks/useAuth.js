import { useCallback, useState } from 'react'
import { tokenStorage } from '../api/client.js'

const EMAIL_KEY = 'account-email'
const NAME_KEY = 'account-name'

/** Owns the session token; credential form state stays in LoginScreen. */

export function useAuth({ onError, onNotice } = {}) {
  const [token, setToken] = useState(tokenStorage.get)
  // The JWT carries only the user id, so the login email is remembered
  // locally for the sidebar account row; sessions from before this
  // simply have no email to show until the next login.
  const [email, setEmail] = useState(() => localStorage.getItem(EMAIL_KEY) || '')
  // Display name from Google sign-in; shown instead of the private email.
  const [name, setName] = useState(() => localStorage.getItem(NAME_KEY) || '')

  const clearSession = useCallback(() => {
    tokenStorage.clear()
    localStorage.removeItem(EMAIL_KEY)
    localStorage.removeItem(NAME_KEY)
    setToken('')
    setEmail('')
    setName('')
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
    if (data.name) {
      localStorage.setItem(NAME_KEY, data.name)
      setName(data.name)
    }
  }, [onError])

  // Refresh identity from /auth/me (e.g. name stored by a Google
  // sign-in on another device, or a session from before names existed).
  const setIdentity = useCallback(identity => {
    if (!identity) return
    if (identity.email) {
      const normalized = identity.email.trim().toLowerCase()
      localStorage.setItem(EMAIL_KEY, normalized)
      setEmail(normalized)
    }
    if (identity.name) {
      localStorage.setItem(NAME_KEY, identity.name)
      setName(identity.name)
    }
  }, [])

  // What the account chip shows: Google name, else the email prefix
  // (never the full private email).
  const displayName = name || (email ? email.split('@')[0] : '')

  return { token, email, name, displayName, setIdentity, authenticate,
           authenticateWithGoogle, logout: clearSession, clearSession }
}
