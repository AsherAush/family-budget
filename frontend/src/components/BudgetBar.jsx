import { useState } from 'react'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'

/** Per-category budget: progress bar green->amber->red, inline set limit. */
export default function BudgetBar({ budget, category, onSetBudget, onDeleteBudget, notify, onError }) {
  const [editing, setEditing] = useState(false)
  const [limit, setLimit] = useState('')
  const [busy, setBusy] = useState(false)

  const save = async () => {
    const value = Number(limit)
    if (!value || value <= 0) return
    setBusy(true)
    try {
      await onSetBudget({ category, subcategory: '', monthly_limit: value })
      notify('תקציב ל' + category + ' נקבע על ' + fmt(value))
      setEditing(false); setLimit('')
    } catch (e) { onError(e.message) } finally { setBusy(false) }
  }

  if (!budget && !editing) {
    return (
      <div className="budget-bar empty">
        <button className="budget-set" onClick={() => setEditing(true)}><Icon name="target" size={16} /> קבע תקציב חודשי</button>
      </div>
    )
  }
  if (editing) {
    return (
      <div className="budget-bar editing">
        <input type="number" min="1" placeholder="תקציב ₪" value={limit} autoFocus
               onChange={e => setLimit(e.target.value)}
               onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setEditing(false) }} />
        <button className="primary" disabled={busy} onClick={save}>שמור</button>
        <button className="ghost" onClick={() => setEditing(false)}>ביטול</button>
      </div>
    )
  }
  const pct = Math.min(budget.percent || 0, 100)
  const level = budget.percent >= 100 ? 'over' : budget.percent >= 75 ? 'warn' : 'ok'
  return (
    <div className={'budget-bar ' + level}>
      <div className="budget-meta">
        <span><Icon name="target" size={16} /> {fmt(budget.spent)} מתוך {fmt(budget.monthly_limit)}</span>
        <span className="budget-actions">
          <strong>{Math.round(budget.percent || 0)}%</strong>
          <button title="שנה תקציב" onClick={() => { setLimit(String(budget.monthly_limit)); setEditing(true) }}><Icon name="edit" size={16} /></button>
          <button title="מחק תקציב" onClick={async () => {
            try { await onDeleteBudget(budget.id); notify('התקציב נמחק', 'info') }
            catch (e) { onError(e.message) }
          }}><Icon name="trash" size={16} /></button>
        </span>
      </div>
      <div className="budget-track"><i style={{ width: pct + '%' }} /></div>
      <small className={budget.remaining < 0 ? 'neg' : 'muted'}>
        {budget.remaining < 0
          ? <><Icon name="alert" size={14} /> חריגה של {fmt(Math.abs(budget.remaining))}</>
          : 'נשארו ' + fmt(budget.remaining) + ' החודש'}
      </small>
    </div>
  )
}
