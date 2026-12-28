import { useEffect, useMemo, useRef, useState } from 'react'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../domain/constants.js'
import { fmt } from '../utils/format.js'

const SORTS = [
  ['date-desc', 'תאריך ↓'], ['date-asc', 'תאריך ↑'],
  ['amount-desc', 'סכום ↓'], ['amount-asc', 'סכום ↑'],
]

function EditModal({ tx, structure, onClose, onSave, notify, onError }) {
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
      notify('התנועה עודכנה ✏️')
      onClose()
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={e => e.stopPropagation()} onSubmit={save}>
        <h3>✏️ עריכת תנועה</h3>
        <label>סוג
          <select value={form.type} onChange={e => {
            const type = e.target.value
            const category = Object.keys(structure[type] || {})[0] || ''
            setForm({ ...form, type, category, subcategory: structure[type]?.[category]?.[0] || '' })
          }}>
            {TRANSACTION_TYPES.map(t => <option key={t} value={t}>{TYPE_META[t].icon} {TYPE_META[t].label}</option>)}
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

/** Transactions with search, type filter, sorting, edit modal, delete. */
export default function TransactionsTable({ id, transactions, structure, onDelete, onUpdate, onExport, notify, onError }) {
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [sort, setSort] = useState('date-desc')
  const [editing, setEditing] = useState(null)
  const searchRef = useRef(null)

  useEffect(() => {
    const onKey = e => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'SELECT' && tag !== 'TEXTAREA') {
        e.preventDefault(); searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = transactions.filter(t =>
      (typeFilter === 'all' || t.type === typeFilter) &&
      (!q || [t.note, t.category, t.subcategory].join(' ').toLowerCase().includes(q)))
    const sorted = [...filtered]
    if (sort === 'date-desc') sorted.sort((a, b) => b.date.localeCompare(a.date))
    if (sort === 'date-asc') sorted.sort((a, b) => a.date.localeCompare(b.date))
    if (sort === 'amount-desc') sorted.sort((a, b) => b.amount - a.amount)
    if (sort === 'amount-asc') sorted.sort((a, b) => a.amount - b.amount)
    return sorted
  }, [transactions, query, typeFilter, sort])

  const visibleTotal = visible.reduce((sum, t) => sum + (t.type === 'expense' ? -t.amount : t.amount), 0)

  return (
    <section id={id} className="panel reveal">
      <div className="panel-head">
        <h2>🧾 תנועות החודש</h2>
        <button onClick={async () => {
          try { await onExport(); notify('הקובץ ירד למחשב 📥') }
          catch (e) { onError(e.message) }
        }}>📥 ייצוא CSV</button>
      </div>
      <div className="tx-toolbar">
        <input ref={searchRef} className="tx-search" placeholder="🔍 חיפוש בהערה או קטגוריה…  ( / )"
               value={query} onChange={e => setQuery(e.target.value)} />
        <div className="filter-chips">
          <button className={typeFilter === 'all' ? 'chip-btn active' : 'chip-btn'} onClick={() => setTypeFilter('all')}>הכול</button>
          {TRANSACTION_TYPES.map(t => (
            <button key={t} className={typeFilter === t ? 'chip-btn active' : 'chip-btn'} onClick={() => setTypeFilter(t)}>
              {TYPE_META[t].icon} {TYPE_META[t].label}
            </button>
          ))}
        </div>
        <select value={sort} onChange={e => setSort(e.target.value)} aria-label="מיון">
          {SORTS.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>
      {(query || typeFilter !== 'all') && (
        <p className="muted tx-filter-info">מציג {visible.length} מתוך {transactions.length} תנועות · סך הכול במסוננות: {fmt(visibleTotal)}</p>
      )}
      <div className="table-scroll">
        <table className="tx-table">
          <thead><tr><th>תאריך</th><th>קטגוריה</th><th>הערה</th><th>סכום</th><th></th></tr></thead>
          <tbody>
            {visible.map(t => (
              <tr key={t.id}>
                <td className="muted">{t.date}</td>
                <td>{CAT_ICONS[t.category] || ''} {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
                <td className="muted">{t.note || ''}</td>
                <td className={'amt ' + t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</td>
                <td className="tx-actions">
                  <button className="del tx-edit" title="עריכה" onClick={() => setEditing(t)}>✏️</button>
                  <button className="del tx-del" title="מחיקה לצמיתות"
                    onClick={() => window.confirm(`למחוק לצמיתות את התנועה ${t.category} ${fmt(t.amount)}?`) && onDelete(t.id)}>
                    🗑️ מחק</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!transactions.length && (
        <p className="empty-state">🌱 אין תנועות החודש עדיין.<br />לחץ על תת־קטגוריה למעלה כדי להוסיף, או העלה דף פירוט בנק והמערכת תקטלג לבד.</p>
      )}
      {transactions.length > 0 && !visible.length && (
        <p className="empty-state">🔍 לא נמצאו תנועות שמתאימות לחיפוש. נסה מילה אחרת.</p>
      )}
      {editing && (
        <EditModal tx={editing} structure={structure} onClose={() => setEditing(null)}
                   onSave={onUpdate} notify={notify} onError={onError} />
      )}
    </section>
  )
}
