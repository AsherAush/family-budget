import { useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { Chip } from './ui/Chip.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Actions, Bar, IconButton, LimitInput, Meta, Remaining } from './BudgetBar.styles.js'

/** Per-category budget: progress bar green->amber->red, inline set limit. */
export default function BudgetBar({ budget, category, onSetBudget, onDeleteBudget, notify, onError }) {
  const [editing, setEditing] = useState(false)
  const [limit, setLimit] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const [deleting, setDeleting] = useState(false)
  const deletingRef = useRef(false)
  const theme = useTheme()

  const save = async () => {
    const value = Number(limit)
    if (!value || value <= 0 || isBusy()) return
    const snapshot = limit
    setLimit('')
    try {
      await run(async () => {
        await onSetBudget({ category, subcategory: '', monthly_limit: value })
        notify('תקציב ל' + category + ' נקבע על ' + fmt(value))
        setEditing(false)
      })
    } catch (e) { setLimit(snapshot); onError(e.message) }
  }

  const remove = async () => {
    if (deletingRef.current) return
    deletingRef.current = true
    setDeleting(true)
    try { await onDeleteBudget(budget.id); notify('התקציב נמחק', 'info') }
    catch (e) { onError(e.message) }
    finally { deletingRef.current = false; setDeleting(false) }
  }

  if (!budget && !editing) {
    return (
      <Bar $variant="empty">
        <Chip $dashed onClick={() => setEditing(true)}><Icon name="target" size={16} /> קבע תקציב חודשי</Chip>
      </Bar>
    )
  }
  if (editing) {
    return (
      <Bar $variant="editing">
        <LimitInput type="number" min="1" placeholder="תקציב ₪" value={limit} autoFocus disabled={busy}
               onChange={e => setLimit(e.target.value)}
               onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape' && !busy) setEditing(false) }} />
        <Button $variant="primary" disabled={busy} onClick={save}>{busy ? 'שומר…' : 'שמור'}</Button>
        <Button $variant="ghost" disabled={busy} onClick={() => setEditing(false)}>ביטול</Button>
      </Bar>
    )
  }
  const level = budget.percent >= 100 ? 'over' : budget.percent >= 75 ? 'warn' : 'ok'
  const fill = level === 'over' ? theme.red : level === 'warn' ? theme.amber : theme.green
  return (
    <Bar>
      <Meta>
        <span><Icon name="target" size={16} /> {fmt(budget.spent)} מתוך {fmt(budget.monthly_limit)}</span>
        <Actions>
          <strong>{Math.round(budget.percent || 0)}%</strong>
          <IconButton title="שנה תקציב" disabled={deleting} aria-label={'שינוי תקציב ' + category} onClick={() => { setLimit(String(budget.monthly_limit)); setEditing(true) }}><Icon name="edit" size={16} /></IconButton>
          <IconButton title="מחק תקציב" disabled={deleting} aria-label={'מחיקת תקציב ' + category} onClick={remove}><Icon name="trash" size={16} /></IconButton>
        </Actions>
      </Meta>
      <ProgressBar percent={budget.percent || 0} color={fill}
                   label={'ניצול תקציב ' + category} />
      <Remaining $neg={budget.remaining < 0}>
        {budget.remaining < 0
          ? <><Icon name="alert" size={14} /> חריגה של {fmt(Math.abs(budget.remaining))}</>
          : 'נשארו ' + fmt(budget.remaining) + ' החודש'}
      </Remaining>
    </Bar>
  )
}
