import { useRef, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { Input } from '../ui/fields.js'
import { DangerPanel, Intro, TypedField, TypedLabel } from '../DangerZone.styles.js'
import { DeleteForm } from './DeleteAccountPanel.styles.js'

/**
 * Danger zone: permanently delete own account and everything it
 * owns (households, transactions, budgets, goals, reminders...).
 * Strong confirmation: own email + the word מחק. Button stays
 * locked while sending; success logs out immediately.
 */
export default function DeleteAccountPanel({ authService, email, onLogout, onError }) {
  const [typedEmail, setTypedEmail] = useState('')
  const [typedWord, setTypedWord] = useState('')
  const [busy, setBusy] = useState(false)
  const inFlight = useRef(false)
  const ready = typedWord.trim() === 'מחק'
    && email && typedEmail.trim().toLowerCase() === email.toLowerCase()

  const submit = async () => {
    if (!ready || inFlight.current) return
    inFlight.current = true
    setBusy(true)
    try {
      await authService.deleteAccount(typedEmail.trim(), typedWord.trim())
      onLogout()
    } catch (e) {
      onError(e.message)
      inFlight.current = false
      setBusy(false)
    }
  }

  return (
    <DangerPanel>
      <h3><Icon name="alert" size={18} /> מחיקת החשבון לצמיתות</h3>
      <Intro>
        מחיקת החשבון מוחקת הכול לצמיתות, בלי אפשרות שחזור: החשבון,
        משקי הבית שבבעלותך וכל הנתונים בהם (תנועות, תקציבים, קבועות,
        יעדים, תזכורות). חברי משפחה במשק בית שלך יאבדו גישה אליו.
        ממשקי בית של אחרים רק תוסר כחבר. מומלץ לייצא גיבוי קודם.
      </Intro>
      <DeleteForm>
        <TypedField>
          <TypedLabel htmlFor="delete-account-email">
            לאישור, כתוב את האימייל שלך
          </TypedLabel>
          <Input id="delete-account-email" type="email" dir="ltr"
            autoComplete="off" value={typedEmail} disabled={busy}
            onChange={e => setTypedEmail(e.target.value)} />
        </TypedField>
        <TypedField>
          <TypedLabel htmlFor="delete-account-word">
            וכתוב: מחק
          </TypedLabel>
          <Input id="delete-account-word" autoComplete="off"
            value={typedWord} disabled={busy}
            onChange={e => setTypedWord(e.target.value)} />
        </TypedField>
        <Button type="button" $variant="danger" $loading={busy}
          disabled={!ready || busy} onClick={submit}>
          {busy ? 'מוחק…' : 'מחק את החשבון שלי לצמיתות'}
        </Button>
      </DeleteForm>
    </DangerPanel>
  )
}
