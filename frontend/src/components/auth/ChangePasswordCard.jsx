import { useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { Muted, ErrorText } from '../ui/text.js'
import PasswordField from './PasswordField.jsx'
import { validateNewPassword } from './passwordValidation.js'
import { Panel, Form, Actions } from './ChangePasswordCard.styles.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'

/** Settings card: change password (current + new + confirm). */
export default function ChangePasswordCard({ onChangePassword, notify, embedded = false }) {
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()

  const submit = async e => {
    e.preventDefault()
    const problem = !current ? 'יש להזין את הסיסמה הנוכחית'
      : validateNewPassword(next, confirm)
      || (next === current ? 'הסיסמה החדשה זהה לנוכחית' : '')
    if (problem) { setError(problem); return }
    if (isBusy()) return
    setError('')
    try {
      await run(async () => {
        await onChangePassword(current, next)
        setCurrent(''); setNext(''); setConfirm('')
        notify('הסיסמה שונתה בהצלחה')
      })
    } catch (err) {
      setError(err.message); notify(err.message, 'error')
    }
  }

  const Heading = embedded ? 'h3' : 'h2'
  const content = (
    <>
      <Heading><Icon name="lock" size={18} /> שינוי סיסמה</Heading>
      <Muted as="p">בחר סיסמה חדשה של לפחות 8 תווים.</Muted>
      <Form onSubmit={submit}>
        <PasswordField label="סיסמה נוכחית" placeholder="הסיסמה הנוכחית" disabled={busy}
          value={current} onChange={setCurrent} autoComplete="current-password" />
        <PasswordField label="סיסמה חדשה" placeholder="לפחות 8 תווים" disabled={busy}
          value={next} onChange={setNext} autoComplete="new-password" />
        <PasswordField label="אימות סיסמה חדשה" placeholder="הזן שוב את הסיסמה החדשה" disabled={busy}
          value={confirm} onChange={setConfirm} autoComplete="new-password" />
        {error && <ErrorText role="alert">{error}</ErrorText>}
        <Actions>
          <Button $variant="primary" disabled={busy}>
            {busy ? 'משנה…' : <><Icon name="check" size={16} /> שינוי סיסמה</>}
          </Button>
        </Actions>
      </Form>
    </>
  )
  return embedded ? <div>{content}</div> : <Panel>{content}</Panel>
}
