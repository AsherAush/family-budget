import { useState } from 'react'
import { useTheme } from 'styled-components'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import {
  Actions, AddButton, AmountInput, Amounts, Card, DeleteButton, Head,
  Meta, Name, Remaining, RingFill, RingLabel, RingTrack, RingWrap, SubNote,
} from './GoalCard.styles.js'

const R = 34
const CIRC = 2 * Math.PI * R

const fmtDate = iso => iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''

/** "₪X בחודש" needed to hit the target date, when it is still ahead. */
function monthlyNeeded(goal) {
  if (!goal.target_date || goal.remaining <= 0) return null
  const days = (new Date(goal.target_date + 'T00:00:00') - new Date()) / 86400000
  if (days <= 0) return 'overdue'
  return Math.ceil(goal.remaining / Math.max(days / 30.44, 1 / 30.44))
}

/** One savings goal: progress ring, remaining, add-money, delete. */
export default function GoalCard({ goal, color, onAddMoney, onDelete, notify, onError }) {
  const theme = useTheme()
  const [amount, setAmount] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const done = goal.remaining <= 0
  const ringColor = done ? theme.green : color
  const perMonth = monthlyNeeded(goal)

  const submit = async e => {
    e.preventDefault()
    const value = Number(amount)
    if (!value || value <= 0 || isBusy()) return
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
    if (!window.confirm('למחוק את היעד "' + goal.name + '"?')) return
    try {
      await run(async () => { await onDelete(goal.id); notify('היעד נמחק', 'info') })
    } catch (err) { onError(err.message) }
  }

  return (
    <Card $done={done}>
      <Head>
        <RingWrap role="img" aria-label={'הושגו ' + goal.percent + ' אחוז מהיעד'}>
          <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden="true">
            <RingTrack cx="42" cy="42" r={R} />
            <RingFill cx="42" cy="42" r={R} $color={ringColor}
              strokeDasharray={CIRC}
              strokeDashoffset={CIRC * (1 - Math.min(100, Math.max(0, goal.percent)) / 100)} />
          </svg>
          <RingLabel>{goal.percent}%</RingLabel>
        </RingWrap>
        <Meta>
          <Name>{goal.name}</Name>
          <Amounts><strong>{fmt(goal.saved_amount)}</strong> מתוך {fmt(goal.target_amount)}</Amounts>
          <Remaining $done={done}>
            {done
              ? <><Icon name="trophy" size={15} /> היעד הושג</>
              : 'נשאר עוד ' + fmt(goal.remaining)}
          </Remaining>
          {goal.target_date && (
            <SubNote>
              <Icon name="calendar" size={13} /> עד {fmtDate(goal.target_date)}
              {perMonth === 'overdue' && !done ? ' · תאריך היעד עבר' : ''}
              {typeof perMonth === 'number' ? ' · כ־' + fmt(perMonth) + ' בחודש' : ''}
            </SubNote>
          )}
        </Meta>
      </Head>
      <Actions onSubmit={submit}>
        <AmountInput type="number" min="1" step="any" inputMode="decimal" disabled={busy}
          placeholder="להוסיף ₪" value={amount} aria-label={'סכום להוספה ליעד ' + goal.name}
          onChange={e => setAmount(e.target.value)} />
        <AddButton $variant="soft" disabled={busy || !amount}>
          {busy ? 'שומר…' : <><Icon name="plus" size={15} /> הוסף</>}
        </AddButton>
        <DeleteButton type="button" title="מחק יעד" aria-label={'מחק את היעד ' + goal.name}
          disabled={busy} onClick={remove}>
          <Icon name="trash" size={16} />
        </DeleteButton>
      </Actions>
    </Card>
  )
}
