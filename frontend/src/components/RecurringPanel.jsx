import { useMemo, useState } from 'react'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'

/** Recurring templates: list, add, delete, generate this month. */
export default function RecurringPanel({ id, recurring, structure, month, onAdd, onDelete, onGenerate, notify, onError }) {
  const [form, setForm] = useState({ type: 'expense', category: '', subcategory: '', amount: '', note: '', day_of_month: 1 })
  const [busy, setBusy] = useState(false)
  const categories = useMemo(() => Object.keys(structure[form.type] || {}), [structure, form.type])
  const category = form.category || categories[0] || ''
  const subcategories = structure[form.type]?.[category] || []
  const subcategory = form.subcategory || subcategories[0] || ''

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category) return
    setBusy(true)
    try {
      await onAdd({ ...form, category, subcategory, amount: Number(form.amount), day_of_month: Number(form.day_of_month) || 1 })
      notify('נוספה תנועה קבועה: ' + (subcategory || category) + ' ' + fmt(form.amount))
      setForm({ ...form, amount: '', note: '' })
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  const generate = async () => {
    setBusy(true)
    try {
      const result = await onGenerate()
      notify(result.created ? `נוצרו ${result.created} תנועות קבועות לחודש` : 'לא נוצרו תנועות חדשות, כנראה כבר נוצרו לחודש הזה', result.created ? 'success' : 'info')
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <section id={id} className="panel recurring-panel reveal">
      <div className="panel-head">
        <h2><Icon name="repeat" /> תנועות קבועות</h2>
        <button className="primary" disabled={busy || !recurring.length} onClick={generate}>
          <Icon name="zap" size={16} /> צור תנועות קבועות לחודש
        </button>
      </div>
      <p className="muted">שכר דירה, משכורת, מנויים — מגדירים פעם אחת, ובלחיצה הם נכנסים לחודש.</p>
      {recurring.length ? (
        <ul className="recurring-list">
          {recurring.map(r => (
            <li key={r.id}>
              <span className="recurring-name">
                {CAT_ICONS[r.category]
                  ? <CategoryIcon category={r.category} size={16} />
                  : <Icon name={TYPE_META[r.type]?.icon || 'tag'} size={16} />} {r.subcategory || r.category}
                {r.note ? <small className="muted"> · {r.note}</small> : null}
              </span>
              <span className="muted">ב־{r.day_of_month} לחודש</span>
              <strong className={'amt ' + r.type}>{r.type === 'expense' ? '−' : '+'}{fmt(r.amount)}</strong>
              <button className="del" title="מחק תבנית" onClick={async () => {
                if (!window.confirm('למחוק את התנועה הקבועה ' + (r.subcategory || r.category) + '?')) return
                try { await onDelete(r.id); notify('התבנית נמחקה', 'info') } catch (err) { onError(err.message) }
              }}><Icon name="trash" size={16} /></button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-state"><Icon name="sprout" /> עדיין אין תנועות קבועות. הוסף את הראשונה למטה.</p>
      )}
      <form className="recurring-form" onSubmit={submit}>
        <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value, category: '', subcategory: '' })}>
          {TRANSACTION_TYPES.map(t => <option key={t} value={t}>{TYPE_META[t].label}</option>)}
        </select>
        <select value={category} onChange={e => setForm({ ...form, category: e.target.value, subcategory: '' })}>
          {categories.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={subcategory} onChange={e => setForm({ ...form, subcategory: e.target.value })}>
          {subcategories.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" min="1" placeholder="סכום ₪" value={form.amount} required
               onChange={e => setForm({ ...form, amount: e.target.value })} />
        <input placeholder="הערה" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        <label className="day-field">יום
          <input type="number" min="1" max="31" value={form.day_of_month}
                 onChange={e => setForm({ ...form, day_of_month: e.target.value })} />
        </label>
        <button className="primary" disabled={busy}><Icon name="plus" size={16} /> הוסף קבועה</button>
      </form>
    </section>
  )
}
