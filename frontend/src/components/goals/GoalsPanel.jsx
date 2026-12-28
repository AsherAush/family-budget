import { useState } from 'react'
import { PALETTE } from '../../domain/constants.js'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import { EmptyState } from '../ui/text.js'
import GoalCard from './GoalCard.jsx'
import {
  AmountInput, DateField, DateInput, GoalForm, Grid, Intro,
  NameInput, Panel, PanelTitle,
} from './GoalsPanel.styles.js'

const EMPTY = { name: '', target_amount: '', saved_amount: '', target_date: '' }

/** Savings goals section: goal cards + add-goal form. */
export default function GoalsPanel({ goals, onAdd, onUpdate, onDelete, notify, onError }) {
  const [form, setForm] = useState(EMPTY)
  const [busy, setBusy] = useState(false)
  const patch = fields => setForm({ ...form, ...fields })

  const submit = async e => {
    e.preventDefault()
    if (!form.name.trim() || !(Number(form.target_amount) > 0)) return
    setBusy(true)
    try {
      await onAdd({
        name: form.name.trim(),
        target_amount: Number(form.target_amount),
        saved_amount: Number(form.saved_amount) || 0,
        ...(form.target_date ? { target_date: form.target_date } : {}),
      })
      notify('נוסף יעד חיסכון: ' + form.name.trim() + ' · ' + fmt(form.target_amount))
      setForm(EMPTY)
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <Panel>
      <PanelTitle><Icon name="piggy" /> יעדי חיסכון</PanelTitle>
      <Intro>מטרה, סכום, ותאריך אם יש — והטבעת מתמלאת ככל שמתקדמים.</Intro>
      {goals?.length ? (
        <Grid>
          {goals.map((goal, i) => (
            <GoalCard key={goal.id} goal={goal} color={PALETTE[i % PALETTE.length]}
              onAddMoney={(g, value) => onUpdate(g.id, { saved_amount: g.saved_amount + value })}
              onDelete={onDelete} notify={notify} onError={onError} />
          ))}
        </Grid>
      ) : (
        <EmptyState as="p"><Icon name="sprout" /> עדיין אין יעדי חיסכון. קבע את הראשון כאן למטה — חופשה, רכב, קרן חירום.</EmptyState>
      )}
      <GoalForm onSubmit={submit}>
        <NameInput placeholder="שם היעד" value={form.name} required maxLength={80}
          aria-label="שם היעד" onChange={e => patch({ name: e.target.value })} />
        <AmountInput type="number" min="1" step="any" placeholder="יעד ₪" required
          value={form.target_amount} aria-label="סכום היעד"
          onChange={e => patch({ target_amount: e.target.value })} />
        <AmountInput type="number" min="0" step="any" placeholder="כבר נחסך ₪"
          value={form.saved_amount} aria-label="סכום שכבר נחסך"
          onChange={e => patch({ saved_amount: e.target.value })} />
        <DateField>עד
          <DateInput type="date" value={form.target_date} aria-label="תאריך יעד (לא חובה)"
            onChange={e => patch({ target_date: e.target.value })} />
        </DateField>
        <Button $variant="primary" disabled={busy}><Icon name="plus" size={16} /> הוסף יעד</Button>
      </GoalForm>
    </Panel>
  )
}
