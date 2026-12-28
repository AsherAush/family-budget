import { useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { Muted, ErrorText } from '../ui/text.js'
import PasswordField from './PasswordField.jsx'
import { validateNewPassword } from './passwordValidation.js'
import { Panel, Form, Actions } from './ChangePasswordCard.styles.js'

/** Settings card: change password (current + new + confirm). */
export default function ChangePasswordCard({ onChangePassword, notify }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async e => {
    e.preventDefault()
    const problem = !current ? 'יש להזין את הסיסמה הנוכחית'
      : validateNewPassword(next, confirm)
      || (next === current ? 'הסיסמה החדשה זהה לנוכחית' : '')
    if (problem) { setError(problem); return }
    setBusy(true); setError('')
    try {
      await onChangePassword(current, next)
      setCurrent(''); setNext(''); setConfirm('')
      notify('הסיסמה שונתה בהצלחה')
    } catch (err) {
      setError(err.message); notify(err.message, 'error')
    } finally { setBusy(false) }
  }

  return (
    <Panel>
      <h2><Icon name="lock" /> שינוי סיסמה</h2>
      <Muted as="p">בחר סיסמה חדשה של לפחות 8 תווים.</Muted>
      <Form onSubmit={submit}>
        <PasswordField label="סיסמה נוכחית" placeholder="הסיסמה הנוכחית"
          value={current} onChange={setCurrent} autoComplete="current-password" />
        <PasswordField label="סיסמה חדשה" placeholder="לפחות 8 תווים"
          value={next} onChange={setNext} autoComplete="new-password" />
        <PasswordField label="אימות סיסמה חדשה" placeholder="הזן שוב את הסיסמה החדשה"
          value={confirm} onChange={setConfirm} autoComplete="new-password" />
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <Actions>
          <Button $variant="primary" disabled={busy}>
            {busy ? 'משנה…' : <><Icon name="check" size={16} /> שינוי סיסמה</>}
          </Button>
        </Actions>
      </Form>
    </Panel>
  )
}
