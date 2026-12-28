import { useState } from 'react'
import { today } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { AmountInput, DateInput, Form, NoteInput } from './QuickAddForm.styles.js'

/** Inline add-transaction form shown under an open subcategory row. */
export default function QuickAddForm({ busy, onSubmit }) {
  const [form, setForm] = useState({ amount: '', note: '', date: today() })
  const patch = fields => setForm({ ...form, ...fields })

  return (
    <Form onSubmit={e => { e.preventDefault(); onSubmit(form) }}>
      <AmountInput type="number" min="0" step="0.01" placeholder="סכום ₪" autoFocus
             value={form.amount} onChange={e => patch({ amount: e.target.value })} required />
      <NoteInput placeholder="הערה (איזו חנות?)" value={form.note}
             onChange={e => patch({ note: e.target.value })} />
      <DateInput type="date" value={form.date} onChange={e => patch({ date: e.target.value })} required />
      <Button $variant="primary" disabled={busy}><Icon name="plus" size={16} /> הוסף</Button>
    </Form>
  )
}
