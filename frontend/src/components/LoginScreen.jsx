import { useState } from 'react'
import Icon from './icons/Icon.jsx'

export default function LoginScreen({ error, onAuthenticate }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="logo"><Icon name="home" size={40} /></div>
        <h1>התקציב שלנו</h1>
        <p className="muted">ניהול תקציב משפחתי חכם, חודש אחרי חודש</p>
        <form onSubmit={e => { e.preventDefault(); onAuthenticate('login', email, password) }}>
          <input type="email" placeholder="אימייל" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="סיסמה, לפחות 8 תווים" value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="primary big">כניסה</button>
          <button type="button" className="ghost" onClick={() => onAuthenticate('register', email, password)}>משתמש חדש? הרשמה</button>
        </form>
        {error && <p className="err">{error}</p>}
      </div>
    </div>
  )
}
