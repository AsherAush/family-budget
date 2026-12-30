import { useState } from 'react'
import { useTheme } from 'styled-components'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { fmt, formatDate } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import { goalSnapshot, notifyUndo } from '../../hooks/useUndoDelete.js'
import GoalEditForm from './GoalEditForm.jsx'
import {
  Actions, Amounts, Card, CardActions, Head, IconButton, Meta, Name,
  Remaining, RingFill, RingLabel, RingTrack, RingWrap, SubNote,
} from './GoalCard.styles.js'

const R = 34
const CIRC = 2 * Math.PI * R

/** "₪X בחודש" needed to hit the target date, when it is still ahead. */
function monthlyNeeded(goal) {
  if (!goal.target_date || goal.remaining <= 0) return null
  const days = (new Date(goal.target_date + 'T00:00:00') - new Date()) / 86400000
  if (days <= 0) return 'overdue'
  return Math.ceil(goal.remaining / Math.max(days / 30.44, 1 / 30.44))
}

/**
 * One savings goal: progress ring (progressbar semantics), remaining,
 * add-money, edit name/target (PATCH), delete with undo toast
 * (snapshot keeps saved_amount/target_date; create accepts both).
 */
export default function GoalCard({ goal, color, onAddMoney, onUpdate, onDelete, onRestore, notify, onError }) {
  const theme = useTheme()
  const [amount, setAmount] = useState('')
  const [amountError, setAmountError] = useState('')
  const [editing, setEditing] = useState(false)
  const { busy, run, isBusy } = useAsyncAction()
  const done = goal.remaining <= 0
  const ringColor = done ? theme.income : color
  const perMonth = monthlyNeeded(goal)
  const percent = Math.max(0, goal.percent || 0)

  const submit = async e => {
    e.preventDefault()
    const value = Number(amount)
    if (isBusy()) return
    if (!(value > 0)) { setAmountError('יש להזין סכום גדול מאפס'); return }
    setAmountError('')
    const snapshot = amount
    setAmount('')
    try {
      await run(async () => {
        const updated = await onAddMoney(goal, value)
        notify(updated.remaining <= 0
          ? 'היעד "' + goal.name + '" הושג'
          : 'נוספו ' + fmt(value) + ' ליעד "' + goal.name + '"')
      })
    } catch (err) { setAmount(snapshot); onError(err.message) }
  }

  const remove = async () => {
    if (isBusy()) return
    const snapshot = goalSnapshot(goal)
    try {
      await run(async () => {
        await onDelete(goal.id)
        notifyUndo(notify, {
          text: 'היעד נמחק',
          restoredText: 'היעד שוחזר',
          restore: () => onRestore(snapshot),
        })
      })
    } catch (err) { onError(err.message) }
  }

  return (
    <Card $done={done}>
      <Head>
        <RingWrap
          role="progressbar"
          aria-label={'התקדמות היעד ' + goal.name}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.min(100, Math.round(percent))}
          aria-valuetext={`${Math.round(percent)} אחוז, ${fmt(goal.saved_amount)} מתוך ${fmt(goal.target_amount)}`}
        >
          <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
            <RingTrack cx="42" cy="42" r={R} />
            <RingFill cx="42" cy="42" r={R} $color={ringColor}
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - Math.min(100, percent) / 100)} />
          </svg>
          <RingLabel aria-hidden="true">{Math.round(percent)}%</RingLabel>
        </RingWrap>
        <Meta>
          <Name>{goal.name}</Name>
          <Amounts><strong>{fmt(goal.saved_amount)}</strong> מתוך {fmt(goal.target_amount)}</Amounts>
          <Remaining $done={done}>
            {done
              ? <><Icon name="trophy" size={15} /> היעד הושג</>
              : 'נשאר עוד ' + fmt(goal.remaining)}
          </Remaining>
          {!done && (goal.eta_months || goal.monthly_needed) && (
            <SubNote>
              {goal.eta_months ? 'בקצב החיסכון הנוכחי: כ־' + goal.eta_months + ' חודשים' : ''}
              {goal.monthly_needed ? ' · צריך כ־' + fmt(goal.monthly_needed) + ' בחודש' : ''}
              {goal.on_track === true ? ' · במסלול ✓' : goal.on_track === false ? ' · לא במסלול' : ''}
            </SubNote>
          )}
          {goal.target_date && (
            <SubNote>
              <Icon name="calendar" size={13} /> עד {formatDate(goal.target_date, { year: true })}
              {perMonth === 'overdue' && !done ? ' · תאריך היעד עבר' : ''}
              {typeof perMonth === 'number' ? ' · כ־' + fmt(perMonth) + ' בחודש' : ''}
            </SubNote>
          )}
        </Meta>
        <CardActions>
          <IconButton type="button" disabled={busy || editing}
            aria-label={'עריכת היעד ' + goal.name}
            onClick={() => setEditing(true)}>
            <Icon name="edit" size={16} />
          </IconButton>
          <IconButton type="button" disabled={busy}
            aria-label={'מחיקת היעד ' + goal.name} onClick={remove}>
            <Icon name="trash" size={16} />
          </IconButton>
        </CardActions>
      </Head>
      {editing ? (
        <GoalEditForm goal={goal} onUpdate={onUpdate} notify={notify}
          onError={onError} onDone={() => setEditing(false)} />
      ) : (
        <Actions onSubmit={submit}>
          <AmountInput label={'סכום להוספה ליעד ' + goal.name} hideLabel
            value={amount} disabled={busy} error={amountError}
            placeholder="להוסיף"
            onChange={value => { setAmount(value); setAmountError('') }} />
          <Button $variant="soft" $loading={busy} disabled={busy || !amount}>
            {busy ? 'שומר…' : <><Icon name="plus" size={15} /> הוסף כסף</>}
          </Button>
        </Actions>
      )}
    </Card>
  )
}
