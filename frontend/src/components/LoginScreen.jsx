import { useState } from 'react'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { Muted, ErrorText } from './ui/text.js'
import ForgotPasswordForm from './auth/ForgotPasswordForm.jsx'
import PasswordField from './auth/PasswordField.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { SuccessText } from './auth/AuthForms.styles.js'
import { Screen, LoginCard, Logo, Title, LoginForm, LoginInput } from './LoginScreen.styles.js'

export default function LoginScreen({ error, notice, onAuthenticate, onForgotPassword }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login')
  const [pendingMode, setPendingMode] = useState('')
  const { busy, run, isBusy } = useAsyncAction()

  const authenticate = async authMode => {
    if (isBusy()) return
    setPendingMode(authMode)
    try { await run(() => onAuthenticate(authMode, email, password)) }
    finally { setPendingMode('') }
  }

  return (
    <Screen>
      <LoginCard as="div">
        <Logo><Icon name="home" size={40} /></Logo>
        <Title>התקציב שלנו</Title>
        {mode === 'forgot' ? (
          <ForgotPasswordForm initialEmail={email} onForgotPassword={onForgotPassword}
            onBack={() => setMode('login')} />
        ) : (
          <>
            <Muted as="p">ניהול תקציב משפחתי חכם, חודש אחרי חודש</Muted>
            <LoginForm onSubmit={e => { e.preventDefault(); authenticate('login') }}>
              <LoginInput type="email" placeholder="אימייל" value={email} disabled={busy}
                autoComplete="email" onChange={e => setEmail(e.target.value)} required />
              <PasswordField placeholder="סיסמה, לפחות 8 תווים" value={password} disabled={busy}
                onChange={setPassword} autoComplete="current-password" />
              <Button $variant="primary" $big disabled={busy}>
                {pendingMode === 'login' ? 'נכנס…' : 'כניסה'}
              </Button>
              <Button type="button" $variant="ghost" disabled={busy} onClick={() => setMode('forgot')}>שכחתי סיסמה</Button>
              <Button type="button" $variant="ghost" disabled={busy} onClick={() => authenticate('register')}>
                {pendingMode === 'register' ? 'נרשם…' : 'משתמש חדש? הרשמה'}
              </Button>
            </LoginForm>
            {notice && <SuccessText role="status">{notice}</SuccessText>}
            {error && <ErrorText>{error}</ErrorText>}
          </>
        )}
      </LoginCard>
    </Screen>
  )
}
