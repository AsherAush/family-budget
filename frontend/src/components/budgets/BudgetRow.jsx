import { useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { fmt } from '../../utils/format.js'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import ProgressBar from '../ui/ProgressBar.jsx'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import {
  AlertText, EditForm, IconButton, Row, RowActions, RowHead, RowName,
  RowNumbers,
} from './BudgetRow.styles.js'

const levelOf = percent => (percent >= 100 ? 'over' : percent >= 75 ? 'warn' : 'ok')

/**
 * One budget row, editable in place: progress + alert level, inline
 * limit edit (upsert, subcategory preserved), delete with confirm.
 * The limit is a fixed monthly cap; spent is for the viewed month.
 */
export default function BudgetRow({ budget, monthName, onSetBudget, onDeleteBudget, notify, onError }) {
  const theme = useTheme()
  const [editing, setEditing] = useState(false)
  const [limit, setLimit] = useState('')
  const [limitError, setLimitError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const [deleting, setDeleting] = useState(false)
  const deletingRef = useRef(false)
  const [confirm, confirmDialog] = useConfirmDialog()
  const name = budget.category + (budget.subcategory ? ' · ' + budget.subcategory : '')
  const level = levelOf(budget.percent || 0)
  const fill = level === 'over' ? theme.expense
    : level === 'warn' ? theme.warning : theme.income

  const save = async e => {
    e.preventDefault()
    if (isBusy()) return
    const value = Number(limit)
    if (!(value > 0)) {
      setLimitError('התקציב חייב להיות גדול מאפס')
      return
    }
    setLimitError('')
    try {
      await run(async () => {
        await onSetBudget({
          category: budget.category,
          subcategory: budget.subcategory || '',
          monthly_limit: value,
        })
        notify('התקציב ל' + name + ' עודכן ל' + fmt(value))
        setEditing(false)
      })
    } catch (err) { onError(err.message) }
  }

  const remove = async () => {
    if (deletingRef.current) return
    const ok = await confirm({
      title: 'מחיקת תקציב',
      message: `למחוק את התקציב החודשי של ${name} (${fmt(budget.monthly_limit)})? התנועות עצמן לא יימחקו.`,
      confirmLabel: 'מחק תקציב',
      danger: true,
    })
    if (!ok) return
    deletingRef.current = true
    setDeleting(true)
    try { await onDeleteBudget(budget.id); notify('התקציב נמחק', 'info') }
    catch (err) { onError(err.message) }
    finally { deletingRef.current = false; setDeleting(false) }
  }

  if (editing) {
    return (
      <Row>
        <EditForm onSubmit={save}
          onKeyDown={e => { if (e.key === 'Escape' && !busy) setEditing(false) }}>
          <RowName>
            <CategoryIcon category={budget.category} size={16} /> {name}
          </RowName>
          <AmountInput label={'תקציב חודשי ל' + name} hideLabel autoFocus
            disabled={busy} value={limit} error={limitError}
            onChange={value => { setLimit(value); setLimitError('') }} />
          <Button $variant="primary" $loading={busy} disabled={busy}>
            {busy ? 'שומר…' : 'שמור'}
          </Button>
          <Button type="button" $variant="ghost" disabled={busy}
            onClick={() => { setLimitError(''); setEditing(false) }}>
            ביטול
          </Button>
        </EditForm>
        {confirmDialog}
      </Row>
    )
  }

  return (
    <Row>
      <RowHead>
        <RowName>
          <CategoryIcon category={budget.category} size={16} /> {name}
        </RowName>
        <RowNumbers>
          <span>{fmt(budget.spent)} מתוך {fmt(budget.monthly_limit)}</span>
          <strong>{Math.round(budget.percent || 0)}%</strong>
        </RowNumbers>
        <RowActions>
          <IconButton type="button" disabled={deleting}
            aria-label={'שינוי תקציב ' + name}
            onClick={() => { setLimit(String(budget.monthly_limit)); setEditing(true) }}>
            <Icon name="edit" size={16} />
          </IconButton>
          <IconButton type="button" disabled={deleting}
            aria-label={'מחיקת תקציב ' + name} onClick={remove}>
            <Icon name="trash" size={16} />
          </IconButton>
        </RowActions>
      </RowHead>
      <ProgressBar percent={budget.percent || 0} color={fill}
        label={'ניצול תקציב ' + name + ' ב' + monthName}
        valueText={`${Math.round(budget.percent || 0)} אחוז, ${fmt(budget.spent)} מתוך ${fmt(budget.monthly_limit)}`} />
      <AlertText $level={level}>
        {level === 'over'
          ? <><Icon name="alert" size={14} /> חריגה של {fmt(Math.abs(budget.remaining))} מהתקציב ב{monthName}</>
          : level === 'warn'
            ? <><Icon name="alert" size={14} /> מתקרבים לגבול — נשארו {fmt(budget.remaining)} ב{monthName}</>
            : <>נשארו {fmt(budget.remaining)} ב{monthName}</>}
      </AlertText>
      {confirmDialog}
    </Row>
  )
}
