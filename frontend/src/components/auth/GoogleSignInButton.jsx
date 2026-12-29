import { useEffect, useRef, useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { BusyText, Divider, Wrap } from './GoogleSignInButton.styles.js'

const GIS_SRC = 'https://accounts.google.com/gsi/client'
let gisPromise = null

/** Load Google Identity Services once, only when the feature is on. */
function loadGis() {
  if (window.google?.accounts?.id) return Promise.resolve()
  if (!gisPromise) {
    gisPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = GIS_SRC
      script.async = true
      script.onload = resolve
      script.onerror = () => { gisPromise = null; reject(new Error('gis')) }
      document.head.appendChild(script)
    })
  }
  return gisPromise
}

/**
 * "Sign in with Google" — rendered only when the backend reports a
 * GOOGLE_CLIENT_ID (GET /auth/config). The ID token Google returns is
 * posted to our backend, which verifies it server-side; nothing here
 * trusts the credential. Double-submit is guarded like every other
 * auth action, and the button area is inert while a login is in flight.
 */
export default function GoogleSignInButton({ loadConfig, onGoogleLogin, onError, themeKey }) {
  const hostRef = useRef(null)
  const [clientId, setClientId] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const handlersRef = useRef({ onGoogleLogin, onError })
  handlersRef.current = { onGoogleLogin, onError }

  useEffect(() => {
    let alive = true
    loadConfig()
      .then(config => { if (alive) setClientId(config?.google_client_id || '') })
      .catch(() => { /* config unavailable: email login still works */ })
    return () => { alive = false }
  }, [loadConfig])

  useEffect(() => {
    if (!clientId || !hostRef.current) return undefined
    let alive = true
    loadGis()
      .then(() => {
        if (!alive || !hostRef.current) return
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: response => {
            if (isBusy()) return
            run(async () => {
              try {
                await handlersRef.current.onGoogleLogin(response.credential)
              } catch (e) {
                handlersRef.current.onError?.(e.message)
              }
            })
          },
        })
        hostRef.current.innerHTML = ''
        window.google.accounts.id.renderButton(hostRef.current, {
          type: 'standard',
          theme: themeKey === 'dark' ? 'filled_black' : 'outline',
          size: 'large',
          shape: 'pill',
          text: 'continue_with',
          logo_alignment: 'center',
          locale: 'he',
          width: Math.min(hostRef.current.clientWidth || 320, 400),
        })
      })
      .catch(() => handlersRef.current.onError?.(
        'לא הצלחנו לטעון את ההתחברות עם Google, אפשר להיכנס עם אימייל'))
    return () => { alive = false }
  }, [clientId, themeKey, run, isBusy])

  if (!clientId) return null
  return (
    <>
      <Divider aria-hidden="true"><span>או</span></Divider>
      <Wrap $busy={busy} aria-busy={busy || undefined}>
        <div ref={hostRef} />
        {busy && <BusyText role="status">מתחבר עם Google…</BusyText>}
      </Wrap>
    </>
  )
}
