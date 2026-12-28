import { useState } from 'react'
import { today } from '../utils/format.js'
import Icon from './icons/Icon.jsx'

/** Inline add-transaction form shown under an open subcategory row. */
export default function QuickAddForm({ busy, onSubmit }) {
  const [form, setForm] = useState({ amount: '', note: '', date: today() })
  const patch = fields => setForm({ ...form, ...fields })

  return (
    <form onSubmit={e => { e.preventDefault(); onSubmit(form) }}>
      <input type="number" min="0" step="0.01" placeholder="סכום ₪" autoFocus
             value={form.amount} onChange={e => patch({ amount: e.target.value })} required />
      <input placeholder="הערה (איזו חנות?)" value={form.note}
             onChange={e => patch({ note: e.target.value })} />
      <input type="date" value={form.date} onChange={e => patch({ date: e.target.value })} required />
      <button className="primary" disabled={busy}><Icon name="plus" size={16} /> הוסף</button>
    </form>
  )
}
