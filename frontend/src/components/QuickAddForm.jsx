import { useEffect, useRef, useState } from 'react'
import { today } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { AmountInput, DateInput, Form, NoteInput } from './QuickAddForm.styles.js'

/**
 * Inline add-transaction form shown under an open subcategory row.
 * The date defaults to the first day of the month being viewed
 * (month = "YYYY-MM"), so adding to a future/past month does not
 * land in the current one; the user can still pick another day.
 * Falls back to today when no month is given.
 */
export default function QuickAddForm({ busy, month, onSubmit }) {
  const defaultDate = month ? month + '-01' : today()
  const [form, setForm] = useState({ amount: '', note: '', date: defaultDate })
  const [dateTouched, setDateTouched] = useState(false)
  const patch = fields => setForm(f => ({ ...f, ...fields }))

  // If the viewed month changes while the row is open, follow it —
  // unless the user already picked a date by hand.
  useEffect(() => {
    if (!dateTouched) patch({ date: defaultDate })
  }, [defaultDate, dateTouched])

  const submitting = useRef(false)
  const [localBusy, setLocalBusy] = useState(false)
  const disabled = busy || localBusy

  const submit = async e => {
    e.preventDefault()
    if (submitting.current || busy || !form.amount) return
    submitting.current = true
    setLocalBusy(true)
    const snapshot = form
    // Clear immediately so a second click/Enter has nothing to resend;
    // restore the values if the server rejects.
    setForm({ amount: '', note: '', date: form.date })
    try {
      await onSubmit(snapshot)
    } catch {
      setForm(snapshot)
    } finally {
      submitting.current = false
      setLocalBusy(false)
    }
  }

  return (
    <Form onSubmit={submit}>
      <AmountInput type="number" min="0" step="0.01" placeholder="סכום ₪" autoFocus
             disabled={disabled}
             value={form.amount} onChange={e => patch({ amount: e.target.value })} required />
      <NoteInput placeholder="הערה (איזו חנות?)" value={form.note} disabled={disabled}
             onChange={e => patch({ note: e.target.value })} />
      <DateInput type="date" value={form.date} required disabled={disabled}
             onChange={e => { setDateTouched(true); patch({ date: e.target.value }) }} />
      <Button $variant="primary" disabled={disabled}>
        {disabled ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף</>}
      </Button>
    </Form>
  )
}
