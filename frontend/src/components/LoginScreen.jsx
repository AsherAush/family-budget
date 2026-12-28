import { useState } from 'react'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { Muted, ErrorText } from './ui/text.js'
import ForgotPasswordForm from './auth/ForgotPasswordForm.jsx'
import PasswordField from './auth/PasswordField.jsx'
import { SuccessText } from './auth/AuthForms.styles.js'
import { Screen, LoginCard, Logo, Title, LoginForm, LoginInput } from './LoginScreen.styles.js'

export default function LoginScreen({ error, notice, onAuthenticate, onForgotPassword }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [mode, setMode] = useState('login')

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
            <LoginForm onSubmit={e => { e.preventDefault(); onAuthenticate('login', email, password) }}>
              <LoginInput type="email" placeholder="אימייל" value={email}
                autoComplete="email" onChange={e => setEmail(e.target.value)} required />
              <PasswordField placeholder="סיסמה, לפחות 8 תווים" value={password}
                onChange={setPassword} autoComplete="current-password" />
              <Button $variant="primary" $big>כניסה</Button>
              <Button type="button" $variant="ghost" onClick={() => setMode('forgot')}>שכחתי סיסמה</Button>
              <Button type="button" $variant="ghost" onClick={() => onAuthenticate('register', email, password)}>משתמש חדש? הרשמה</Button>
            </LoginForm>
            {notice && <SuccessText role="status">{notice}</SuccessText>}
            {error && <ErrorText>{error}</ErrorText>}
          </>
        )}
      </LoginCard>
    </Screen>
  )
}
