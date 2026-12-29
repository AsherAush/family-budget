import { useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../../theme/tokens.js'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import ErrorState from '../ui/ErrorState.jsx'
import { EmptyState } from '../ui/text.js'
import GoalCard from './GoalCard.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import {
  AmountInput, DateField, DateInput, GoalForm, Grid, Intro,
  NameInput, Panel, PanelTitle,
} from './GoalsPanel.styles.js'

const EMPTY = { name: '', target_amount: '', saved_amount: '', target_date: '' }

/** Savings goals section: goal cards + add-goal form. */
export default function GoalsPanel({ goals, loading, error, onRetry, onAdd, onUpdate, onDelete, notify, onError }) {
  const theme = useTheme()
  const [form, setForm] = useState(EMPTY)
  const { busy, run, isBusy } = useAsyncAction()
  const patch = fields => setForm({ ...form, ...fields })

  const submit = async e => {
    e.preventDefault()
    if (!form.name.trim() || !(Number(form.target_amount) > 0) || isBusy()) return
    const snapshot = form
    setForm(EMPTY)
    try {
      await run(async () => {
        await onAdd({
          name: snapshot.name.trim(),
          target_amount: Number(snapshot.target_amount),
          saved_amount: Number(snapshot.saved_amount) || 0,
          ...(snapshot.target_date ? { target_date: snapshot.target_date } : {}),
        })
        notify('נוסף יעד חיסכון: ' + snapshot.name.trim() + ' · ' + fmt(snapshot.target_amount))
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  return (
    <Panel>
      <PanelTitle><Icon name="piggy" /> יעדי חיסכון</PanelTitle>
      <Intro>מטרה, סכום, ותאריך אם יש — והטבעת מתמלאת ככל שמתקדמים.</Intro>
      {error && !goals?.length ? (
        <ErrorState title="לא הצלחנו לטעון את יעדי החיסכון" message={error} onRetry={onRetry} />
      ) : loading && !goals?.length ? (
        <EmptyState as="p" role="status" aria-busy="true">טוען יעדי חיסכון…</EmptyState>
      ) : goals?.length ? (
        <>
        {error && (
          <ErrorState compact title="הרענון נכשל, מוצגים היעדים האחרונים"
            message={error} onRetry={onRetry} />
        )}
        <Grid>
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal} color={getCategoryColor(theme, goal.name)}
              onAddMoney={(g, value) => onUpdate(g.id, { saved_amount: g.saved_amount + value })}
              onDelete={onDelete} notify={notify} onError={onError} />
          ))}
        </Grid>
        </>
      ) : (
        <EmptyState as="p"><Icon name="sprout" /> עדיין אין יעדי חיסכון. קבע את הראשון כאן למטה — חופשה, רכב, קרן חירום.</EmptyState>
      )}
      <GoalForm onSubmit={submit}>
        <NameInput placeholder="שם היעד" value={form.name} required maxLength={80} disabled={busy}
          aria-label="שם היעד" onChange={e => patch({ name: e.target.value })} />
        <AmountInput type="number" min="1" step="any" placeholder="יעד ₪" required disabled={busy}
          value={form.target_amount} aria-label="סכום היעד"
          onChange={e => patch({ target_amount: e.target.value })} />
        <AmountInput type="number" min="0" step="any" placeholder="כבר נחסך ₪" disabled={busy}
          value={form.saved_amount} aria-label="סכום שכבר נחסך"
          onChange={e => patch({ saved_amount: e.target.value })} />
        <DateField>עד
          <DateInput type="date" value={form.target_date} disabled={busy} aria-label="תאריך יעד (לא חובה)"
            onChange={e => patch({ target_date: e.target.value })} />
        </DateField>
        <Button $variant="primary" disabled={busy}>{busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף יעד</>}</Button>
      </GoalForm>
    </Panel>
  )
}
