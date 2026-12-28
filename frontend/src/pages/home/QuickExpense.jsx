import { useMemo, useState } from 'react'
import { fmt, today } from '../../utils/format.js'

/** Fast expense entry from the home screen. */
export default function QuickExpense({ structure, onAdd, notify, onError, onClose }) {
  const cats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', subcategory: '', amount: '', note: '' })
  const [busy, setBusy] = useState(false)
  const category = form.category || cats[0] || ''
  const subs = structure.expense?.[category] || []
  const subcategory = form.subcategory || subs[0] || ''

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category) return
    setBusy(true)
    try {
      await onAdd({ type: 'expense', category, subcategory, amount: Number(form.amount), note: form.note, date: today() })
      notify('נוספה הוצאה: ' + (subcategory || category) + ' ' + fmt(form.amount))
      onClose()
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <form className="quick-expense reveal" onSubmit={submit}>
      <select value={category} onChange={e => setForm({ ...form, category: e.target.value, subcategory: '' })}>
        {cats.map(c => <option key={c} value={c}>{c}</option>)}
      </select>
      <select value={subcategory} onChange={e => setForm({ ...form, subcategory: e.target.value })}>
        {subs.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <input type="number" min="1" placeholder="סכום ₪" autoFocus required value={form.amount}
             onChange={e => setForm({ ...form, amount: e.target.value })} />
      <input placeholder="הערה (איזו חנות?)" value={form.note}
             onChange={e => setForm({ ...form, note: e.target.value })} />
      <button className="primary" disabled={busy}>הוסף</button>
      <button type="button" className="ghost" onClick={onClose}>ביטול</button>
    </form>
  )
}
