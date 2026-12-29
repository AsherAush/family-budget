import { useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { Muted, ErrorText } from '../ui/text.js'
import { AuthForm, EmailInput, FormTitle, Notice } from './AuthForms.styles.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'

const GENERIC = 'אם קיים חשבון עם האימייל הזה, נשלח אליו קישור לאיפוס הסיסמה. כדאי לבדוק גם בתיקיית הספאם.'

/** Forgot-password form shown from the login screen. */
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
        <EmailInput type="email" placeholder="אימייל" value={email} required disabled={busy}
          autoComplete="email" onChange={e => setEmail(e.target.value)} />
        <Button $variant="primary" $big disabled={busy}>
          {busy ? 'שולח…' : <><Icon name="lock" size={17} /> שליחת קישור לאיפוס</>}
        </Button>
        <Button type="button" $variant="ghost" disabled={busy} onClick={onBack}>חזרה לכניסה</Button>
      </AuthForm>
      {error && <ErrorText role="alert">{error}</ErrorText>}
      {result && (
        <Notice role="status">
          {result.message || GENERIC}
          {result.email_sent === false && (
            <><br />שימו לב: שליחת אימייל עדיין לא מוגדרת בשרת הזה, ולכן הקישור לא נשלח בפועל.
            כדי להפעיל אותה יש להגדיר SMTP בקובץ ‎.env‎ של השרת ולהפעיל מחדש.</>
          )}
        </Notice>
      )}
    </>
  )
}
