import { useEffect, useState } from 'react'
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

  return (
    <Form onSubmit={e => { e.preventDefault(); onSubmit(form) }}>
      <AmountInput type="number" min="0" step="0.01" placeholder="סכום ₪" autoFocus
             value={form.amount} onChange={e => patch({ amount: e.target.value })} required />
      <NoteInput placeholder="הערה (איזו חנות?)" value={form.note}
             onChange={e => patch({ note: e.target.value })} />
      <DateInput type="date" value={form.date} required
             onChange={e => { setDateTouched(true); patch({ date: e.target.value }) }} />
      <Button $variant="primary" disabled={busy}><Icon name="plus" size={16} /> הוסף</Button>
    </Form>
  )
}
