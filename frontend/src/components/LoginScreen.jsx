import { useState } from 'react'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { Muted, ErrorText } from './ui/text.js'
import { Screen, LoginCard, Logo, Title, LoginForm, LoginInput } from './LoginScreen.styles.js'

export default function LoginScreen({ error, onAuthenticate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <Screen>
      <LoginCard as="div">
        <Logo><Icon name="home" size={40} /></Logo>
        <Title>התקציב שלנו</Title>
        <Muted as="p">ניהול תקציב משפחתי חכם, חודש אחרי חודש</Muted>
        <LoginForm onSubmit={e => { e.preventDefault(); onAuthenticate('login', email, password) }}>
          <LoginInput type="email" placeholder="אימייל" value={email} onChange={e => setEmail(e.target.value)} required />
          <LoginInput type="password" placeholder="סיסמה, לפחות 8 תווים" value={password} onChange={e => setPassword(e.target.value)} required />
          <Button $variant="primary" $big>כניסה</Button>
          <Button type="button" $variant="ghost" onClick={() => onAuthenticate('register', email, password)}>משתמש חדש? הרשמה</Button>
        </LoginForm>
        {error && <ErrorText>{error}</ErrorText>}
      </LoginCard>
    </Screen>
  )
}
