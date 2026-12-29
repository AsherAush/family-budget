import { useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { Muted, ErrorText } from '../ui/text.js'
import { Screen, LoginCard, Logo, Title } from '../LoginScreen.styles.js'
import PasswordField from './PasswordField.jsx'
import { validateNewPassword } from './passwordValidation.js'
import { AuthForm, FormTitle } from './AuthForms.styles.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'

/** Reset-password screen for ?reset_token=... links (works logged out). */
export default function ResetPasswordScreen({ token, onResetPassword, onDone, onBack }) {
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const [error, setError] = useState('')

  const submit = async e => {
    e.preventDefault()
    const problem = validateNewPassword(next, confirm)
    if (problem) { setError(problem); return }
    if (isBusy()) return
    setError('')
    try { await run(async () => { await onResetPassword(token, next); onDone() }) }
    catch (err) { setError(err.message) }
  }

  return (
    <Screen>
      <LoginCard as="div">
        <Logo><Icon name="lock" size={40} /></Logo>
        <Title>התקציב שלנו</Title>
        <FormTitle>איפוס סיסמה</FormTitle>
        <Muted as="p">בחר סיסמה חדשה של לפחות 8 תווים.</Muted>
        <AuthForm onSubmit={submit}>
          <PasswordField label="סיסמה חדשה" placeholder="לפחות 8 תווים" disabled={busy}
            value={next} onChange={setNext} autoComplete="new-password" />
          <PasswordField label="אימות סיסמה חדשה" placeholder="הזן שוב את הסיסמה החדשה" disabled={busy}
            value={confirm} onChange={setConfirm} autoComplete="new-password" />
          <Button $variant="primary" $big disabled={busy}>
            {busy ? 'מאפס…' : <><Icon name="check" size={17} /> קביעת סיסמה חדשה</>}
          </Button>
          <Button type="button" $variant="ghost" disabled={busy} onClick={onBack}>חזרה לכניסה</Button>
        </AuthForm>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </LoginCard>
    </Screen>
  )
}
