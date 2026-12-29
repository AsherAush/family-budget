import { useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { ErrorText, Muted } from '../ui/text.js'
import { AuthForm, EmailField, EmailInput, EmailLabel, FormTitle, Notice } from './AuthForms.styles.js'

const GENERIC = 'אם קיים חשבון עם האימייל הזה, נשלח אליו קישור לאיפוס הסיסמה. כדאי לבדוק גם בתיקיית הספאם.'

/**
 * Forgot-password form shown from the login screen. The result
 * copy stays generic and never exposes server configuration.
 */
export default function ForgotPasswordForm({ initialEmail, onForgotPassword, onBack }) {
  const [email, setEmail] = useState(initialEmail || '')
  const { busy, run, isBusy } = useAsyncAction()
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    setError('')
    try { await run(async () => setResult(await onForgotPassword(email.trim()))) }
    catch (err) { setError(err.message) }
  }

  return (
    <>
      <FormTitle>שכחתי סיסמה</FormTitle>
      <Muted as="p">הזן את האימייל של החשבון ונשלח קישור לאיפוס.</Muted>
      <AuthForm onSubmit={submit}>
        <EmailField>
          <EmailLabel htmlFor="forgot-email">אימייל</EmailLabel>
          <EmailInput id="forgot-email" type="email" dir="ltr"
            placeholder="name@example.com" value={email} required
            disabled={busy} autoComplete="email" inputMode="email"
            onChange={e => setEmail(e.target.value)} />
        </EmailField>
        <Button $variant="primary" $big $loading={busy} disabled={busy}>
          {busy ? 'שולח…' : <><Icon name="lock" size={17} /> שליחת קישור לאיפוס</>}
        </Button>
        <Button type="button" $variant="ghost" disabled={busy} onClick={onBack}>
          חזרה לכניסה
        </Button>
      </AuthForm>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      {result && (
        <Notice role="status">
          {GENERIC}
          {result.email_sent === false && (
            <><br />אם לא הגיע מייל תוך כמה דקות, בדקו שוב את כתובת האימייל ונסו פעם נוספת.</>
          )}
        </Notice>
      )}
    </>
  )
}
