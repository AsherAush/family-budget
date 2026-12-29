import { useEffect, useRef, useState } from 'react'
import { dateInMonth } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import AmountInput from './ui/AmountInput.jsx'
import { Button } from './ui/Button.jsx'
import { DateField, DateInput, Form, NoteInput } from './QuickAddForm.styles.js'

/**
 * Inline add-transaction form shown under an open subcategory row.
 * The date defaults inside the month being viewed (month = "YYYY-MM"),
 * keeping today's day-of-month clamped to that month's last day, so
 * adding to a future/past month does not land in the current one;
 * the user can still pick another day.
 */
export default function QuickAddForm({ busy, month, onSubmit }) {
  const defaultDate = dateInMonth(month)
  const [form, setForm] = useState({ amount: '', note: '', date: defaultDate })
  const [dateTouched, setDateTouched] = useState(false)
  const [amountError, setAmountError] = useState('')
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
    if (submitting.current || busy) return
    if (!(Number(form.amount) > 0)) {
      setAmountError('הסכום חייב להיות גדול מאפס')
      return
    }
    setAmountError('')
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
      <AmountInput
        label="סכום"
        hideLabel
        required
        autoFocus
        disabled={disabled}
        value={form.amount}
        error={amountError}
        onChange={amount => patch({ amount })}
      />
      <NoteInput
        placeholder="הערה (איזו חנות?)"
        aria-label="הערה"
        value={form.note}
        disabled={disabled}
        onChange={e => patch({ note: e.target.value })}
      />
      <DateField>
        תאריך
        <DateInput
          type="date"
          value={form.date}
          required
          disabled={disabled}
          onChange={e => { setDateTouched(true); patch({ date: e.target.value }) }}
        />
      </DateField>
      <Button $variant="primary" $loading={disabled} disabled={disabled}>
        {disabled ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף</>}
      </Button>
    </Form>
  )
}
