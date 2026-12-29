import { useState } from 'react'
import { useTheme } from 'styled-components'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { getCategoryColor } from '../../theme/tokens.js'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import ErrorState from '../ui/ErrorState.jsx'
import Panel from '../ui/Panel.jsx'
import { Input } from '../ui/fields.js'
import { Muted } from '../ui/text.js'
import GoalCard from './GoalCard.jsx'
import {
  DateInput, Field, FieldLabel, FormActions, FormBox, GoalForm, Grid,
} from './GoalsPanel.styles.js'

const EMPTY = { name: '', target_amount: '', saved_amount: '', target_date: '' }

/**
 * Savings goals: add form above the grid (behind an add button),
 * goal cards with progress ring, add-money, edit and delete.
 */
export default function GoalsPanel({ goals, loading, error, onRetry, onAdd, onUpdate, onDelete, onRestore, notify, onError }) {
  const theme = useTheme()
  const [form, setForm] = useState(EMPTY)
  const [formOpen, setFormOpen] = useState(false)
  const [formError, setFormError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const patch = fields => setForm({ ...form, ...fields })

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (!form.name.trim()) { setFormError('יש להזין שם ליעד'); return }
    if (!(Number(form.target_amount) > 0)) {
      setFormError('סכום היעד חייב להיות גדול מאפס')
      return
    }
    setFormError('')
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
        setFormOpen(false)
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  return (
    <Panel
      title="יעדי חיסכון"
      icon="piggy"
      actions={(
        <Button type="button" $variant="soft" aria-expanded={formOpen}
          onClick={() => setFormOpen(open => !open)}>
          <Icon name="plus" size={16} /> יעד חדש
        </Button>
      )}
    >
      <Muted as="p">
        מטרה, סכום, ותאריך אם יש — והטבעת מתמלאת ככל שמתקדמים.
        היעדים עצמאיים ואינם תלויים בחודש הנצפה.
      </Muted>
      {formOpen && (
        <FormBox>
          <GoalForm onSubmit={submit} aria-label="הוספת יעד חיסכון">
            <Field>
              <FieldLabel htmlFor="goal-new-name">שם היעד</FieldLabel>
              <Input id="goal-new-name" placeholder="למשל: חופשה" value={form.name}
                required maxLength={80} disabled={busy} autoFocus
                onChange={e => { patch({ name: e.target.value }); setFormError('') }} />
            </Field>
            <AmountInput label="סכום היעד" value={form.target_amount} required
              disabled={busy} error={formError}
              onChange={value => { patch({ target_amount: value }); setFormError('') }} />
            <AmountInput label="כבר נחסך (לא חובה)" value={form.saved_amount}
              disabled={busy}
              onChange={value => patch({ saved_amount: value })} />
            <Field>
              <FieldLabel htmlFor="goal-new-date">תאריך יעד (לא חובה)</FieldLabel>
              <DateInput id="goal-new-date" type="date" value={form.target_date}
                disabled={busy}
                onChange={e => patch({ target_date: e.target.value })} />
            </Field>
            <FormActions>
              <Button $variant="primary" $loading={busy} disabled={busy}>
                {busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף יעד</>}
              </Button>
              <Button type="button" $variant="ghost" disabled={busy}
                onClick={() => setFormOpen(false)}>
                ביטול
              </Button>
            </FormActions>
          </GoalForm>
        </FormBox>
      )}
      {error && !goals?.length ? (
        <ErrorState title="לא הצלחנו לטעון את יעדי החיסכון"
          message={error} onRetry={onRetry} />
      ) : loading && !goals?.length ? (
        <EmptyState icon="piggy" title="טוען יעדי חיסכון…" />
      ) : goals?.length ? (
        <>
          {error && (
            <ErrorState compact title="הרענון נכשל, מוצגים היעדים האחרונים"
              message={error} onRetry={onRetry} />
          )}
          <Grid>
            {goals.map(goal => (
              <GoalCard key={goal.id} goal={goal}
                color={getCategoryColor(theme, goal.name)}
                onAddMoney={(g, value) => onUpdate(g.id, { saved_amount: g.saved_amount + value })}
                onUpdate={onUpdate}
                onDelete={onDelete} onRestore={onRestore}
                notify={notify} onError={onError} />
            ))}
          </Grid>
        </>
      ) : (
        <EmptyState
          icon="sprout"
          title="עדיין אין יעדי חיסכון"
          description="קבע את הראשון — חופשה, רכב, קרן חירום — ועקוב אחרי ההתקדמות בטבעת."
          action={!formOpen && (
            <Button type="button" $variant="primary" onClick={() => setFormOpen(true)}>
              <Icon name="plus" size={16} /> יעד ראשון
            </Button>
          )}
        />
      )}
    </Panel>
  )
}
