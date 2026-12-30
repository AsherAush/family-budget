import { useState } from 'react'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import AuthBrand from './auth/AuthBrand.jsx'
import ForgotPasswordForm from './auth/ForgotPasswordForm.jsx'
import GoogleSignInButton from './auth/GoogleSignInButton.jsx'
import LandingIntro from './auth/LandingIntro.jsx'
import PasswordField from './auth/PasswordField.jsx'
import { Notice } from './auth/AuthForms.styles.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { ErrorText } from './ui/text.js'
import {
  Field, FieldHint, FieldLabel, Layout, LoginCard, LoginForm, LoginInput,
  Screen, Tab, Tabs,
} from './LoginScreen.styles.js'

/**
 * Login / register with real tabs, labels and autoComplete.
 * Email and password fields are dir="ltr". Register validates the
 * 8-character minimum before submit; login does not nag about it.
 * Flows and guards are unchanged (onAuthenticate / onForgotPassword).
 */
export default function LoginScreen({ error, notice, onAuthenticate, onForgotPassword,
  loadAuthConfig, onGoogleLogin, themeKey }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login') // login | register | forgot
  const [localError, setLocalError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const isRegister = mode === 'register'

  const switchMode = next => {
    setMode(next)
    setLocalError('')
  }

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (isRegister && password.length < 8) {
      setLocalError('הסיסמה חייבת להכיל לפחות 8 תווים')
      return
    }
    setLocalError('')
    await run(() => onAuthenticate(mode, email.trim(), password))
  }

  return (
    <Screen>
      <Layout>
      <LandingIntro />
      <LoginCard as="div">
        <AuthBrand />
        {mode === 'forgot' ? (
          <ForgotPasswordForm initialEmail={email} onForgotPassword={onForgotPassword}
            onBack={() => switchMode('login')} />
        ) : (
          <>
            <Tabs role="tablist" aria-label="כניסה או הרשמה">
              <Tab type="button" role="tab" id="auth-tab-login"
                aria-selected={mode === 'login'} $active={mode === 'login'}
                disabled={busy} onClick={() => switchMode('login')}>
                כניסה
              </Tab>
              <Tab type="button" role="tab" id="auth-tab-register"
                aria-selected={isRegister} $active={isRegister}
                disabled={busy} onClick={() => switchMode('register')}>
                הרשמה
              </Tab>
            </Tabs>
            <LoginForm onSubmit={submit}
              aria-labelledby={isRegister ? 'auth-tab-register' : 'auth-tab-login'}>
              <Field>
                <FieldLabel htmlFor="auth-email">אימייל</FieldLabel>
                <LoginInput id="auth-email" type="email" dir="ltr"
                  placeholder="name@example.com" value={email} required
                  disabled={busy} autoComplete="email" inputMode="email"
                  onChange={e => setEmail(e.target.value)} />
              </Field>
              <Field>
                <PasswordField
                  label="סיסמה"
                  placeholder={isRegister ? 'לפחות 8 תווים' : 'הסיסמה שלך'}
                  value={password} disabled={busy}
                  onChange={setPassword}
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                />
                {isRegister && <FieldHint>לפחות 8 תווים. החשבון ייפתח אחרי אישור מנהל המערכת.</FieldHint>}
              </Field>
              <Button $variant="primary" $big $loading={busy} disabled={busy}>
                {busy
                  ? (isRegister ? 'נרשם…' : 'נכנס…')
                  : <><Icon name={isRegister ? 'plus' : 'check'} size={17} /> {isRegister ? 'הרשמה ובקשת אישור' : 'כניסה למערכת'}</>}
              </Button>
              {!isRegister && (
                <Button type="button" $variant="ghost" disabled={busy}
                  onClick={() => switchMode('forgot')}>
                  שכחתי סיסמה
                </Button>
              )}
            </LoginForm>
            <GoogleSignInButton loadConfig={loadAuthConfig}
              onGoogleLogin={onGoogleLogin} themeKey={themeKey}
              onError={setLocalError} />
            {notice && <Notice role="status">{notice}</Notice>}
            {(localError || error) && (
              <ErrorText role="alert">{localError || error}</ErrorText>
            )}
          </>
        )}
      </LoginCard>
      </Layout>
    </Screen>
  )
}
