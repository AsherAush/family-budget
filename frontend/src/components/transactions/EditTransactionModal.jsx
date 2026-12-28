import { useEffect, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { TRANSACTION_TYPES, TYPE_META } from '../../domain/constants.js'

export default function EditTransactionModal({ tx, structure, onClose, onSave, notify, onError }) {
  const [form, setForm] = useState({
    type: tx.type, category: tx.category, subcategory: tx.subcategory || '',
    amount: tx.amount, note: tx.note || '', date: tx.date,
  })
  const [busy, setBusy] = useState(false)
  const categories = Object.keys(structure[form.type] || {})
  const subcategories = structure[form.type]?.[form.category] || []

  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const save = async e => {
    e.preventDefault()
    setBusy(true)
    try {
      await onSave(tx.id, { ...form, amount: Number(form.amount) })
      notify('התנועה עודכנה')
      onClose()
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={e => e.stopPropagation()} onSubmit={save}>
        <h3><Icon name="edit" size={20} /> עריכת תנועה</h3>
        <label>סוג
          <select value={form.type} onChange={e => {
            const type = e.target.value
            const category = Object.keys(structure[type] || {})[0] || ''
            setForm({ ...form, type, category, subcategory: structure[type]?.[category]?.[0] || '' })
          }}>
            {TRANSACTION_TYPES.map(t => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
          </select>
        </label>
        <label>קטגוריה
          <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value, subcategory: structure[form.type]?.[e.target.value]?.[0] || '' })}>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label>תת־קטגוריה
          <select value={form.subcategory} onChange={e => setForm({ ...form, subcategory: e.target.value })}>
            <option value="">—</option>
            {subcategories.map(s => <option key={s} value={s}>{s}</option>)}
            {form.subcategory && !subcategories.includes(form.subcategory) &&
              <option value={form.subcategory}>{form.subcategory}</option>}
          </select>
        </label>
        <label>סכום ₪
          <input type="number" min="0.01" step="0.01" required value={form.amount}
                 onChange={e => setForm({ ...form, amount: e.target.value })} />
        </label>
        <label>הערה
          <input value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        </label>
        <label>תאריך
          <input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} />
        </label>
        <div className="modal-actions">
          <button type="button" className="ghost" onClick={onClose}>ביטול</button>
          <button className="primary" disabled={busy}>{busy ? 'שומר…' : 'שמור שינויים'}</button>
        </div>
      </form>
    </div>
  )
}
