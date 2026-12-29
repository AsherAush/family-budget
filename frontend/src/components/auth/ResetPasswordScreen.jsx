import { useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import Icon from '../icons/Icon.jsx'
import { LoginCard, Screen } from '../LoginScreen.styles.js'
import { Button } from '../ui/Button.jsx'
import { ErrorText, Muted } from '../ui/text.js'
import AuthBrand from './AuthBrand.jsx'
import { AuthForm, FormTitle } from './AuthForms.styles.js'
import PasswordField from './PasswordField.jsx'
import { validateNewPassword } from './passwordValidation.js'

/** Reset-password screen for ?reset_token=… links. */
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
        <AuthBrand />
        <FormTitle>איפוס סיסמה</FormTitle>
        <Muted as="p">בחר סיסמה חדשה של לפחות 8 תווים.</Muted>
        <AuthForm onSubmit={submit}>
          <PasswordField label="סיסמה חדשה" placeholder="לפחות 8 תווים"
            disabled={busy} value={next} onChange={setNext}
            autoComplete="new-password" />
          <PasswordField label="אימות סיסמה חדשה" placeholder="הזן שוב את הסיסמה החדשה"
            disabled={busy} value={confirm} onChange={setConfirm}
            autoComplete="new-password" />
          <Button $variant="primary" $big $loading={busy} disabled={busy}>
            {busy ? 'מאפס…' : <><Icon name="check" size={17} /> קביעת סיסמה חדשה</>}
          </Button>
          <Button type="button" $variant="ghost" disabled={busy} onClick={onBack}>
            חזרה לכניסה
          </Button>
        </AuthForm>
        {error && <ErrorText role="alert">{error}</ErrorText>}
      </LoginCard>
    </Screen>
  )
}
