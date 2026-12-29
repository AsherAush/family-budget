import { useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import AmountInput from './ui/AmountInput.jsx'
import { Button } from './ui/Button.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import { budgetSnapshot, notifyUndo } from '../hooks/useUndoDelete.js'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Actions, Bar, IconButton, Meta, Remaining, SetChip } from './BudgetBar.styles.js'

/**
 * Per-category budget: progress bar green->amber->red, inline set
 * limit. Delete is immediate with an undo toast, like every other
 * single-item delete (undo re-upserts the same limit).
 */
export default function BudgetBar({ budget, category, onSetBudget, onDeleteBudget, onRestore, notify, onError }) {
  const [editing, setEditing] = useState(false)
  const [limit, setLimit] = useState('')
  const [limitError, setLimitError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const [deleting, setDeleting] = useState(false)
  const deletingRef = useRef(false)
  const theme = useTheme()

  const save = async e => {
    e?.preventDefault()
    const value = Number(limit)
    if (isBusy()) return
    if (!(value > 0)) {
      setLimitError('התקציב חייב להיות גדול מאפס')
      return
    }
    setLimitError('')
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
    const snapshot = budgetSnapshot(budget)
    try {
      await onDeleteBudget(budget.id)
      notifyUndo(notify, {
        text: 'התקציב נמחק',
        restoredText: 'התקציב שוחזר',
        restore: () => onRestore(snapshot),
      })
    } catch (e) { onError(e.message) }
    finally { deletingRef.current = false; setDeleting(false) }
  }

  if (!budget && !editing) {
    return (
      <Bar $variant="empty">
        <SetChip $dashed onClick={() => setEditing(true)}>
          <Icon name="target" size={16} /> קבע תקציב חודשי
        </SetChip>
      </Bar>
    )
  }
  if (editing) {
    return (
      <Bar as="form" $variant="editing" onSubmit={save}
           onKeyDown={e => { if (e.key === 'Escape' && !busy) setEditing(false) }}>
        <AmountInput
          label={'תקציב חודשי ל' + category}
          hideLabel
          autoFocus
          disabled={busy}
          value={limit}
          error={limitError}
          onChange={setLimit}
        />
        <Button $variant="primary" $loading={busy} disabled={busy}>
          {busy ? 'שומר…' : 'שמור'}
        </Button>
        <Button type="button" $variant="ghost" disabled={busy}
                onClick={() => { setLimitError(''); setEditing(false) }}>
          ביטול
        </Button>
      </Bar>
    )
  }
  const level = budget.percent >= 100 ? 'over' : budget.percent >= 75 ? 'warn' : 'ok'
  const fill = level === 'over' ? theme.expense
    : level === 'warn' ? theme.warning : theme.income
  return (
    <Bar>
      <Meta>
        <span><Icon name="target" size={16} /> {fmt(budget.spent)} מתוך {fmt(budget.monthly_limit)}</span>
        <Actions>
          <strong>{Math.round(budget.percent || 0)}%</strong>
          <IconButton
            title="שנה תקציב"
            disabled={deleting}
            aria-label={'שינוי תקציב ' + category}
            onClick={() => { setLimit(String(budget.monthly_limit)); setEditing(true) }}
          >
            <Icon name="edit" size={16} />
          </IconButton>
          <IconButton
            title="מחק תקציב"
            disabled={deleting}
            aria-label={'מחיקת תקציב ' + category}
            onClick={remove}
          >
            <Icon name="trash" size={16} />
          </IconButton>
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
