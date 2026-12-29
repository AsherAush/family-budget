import { useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import { Input } from '../ui/fields.js'
import { EditActions, EditField, EditForm, EditLabel } from './GoalEditForm.styles.js'

/**
 * Edit a goal's name + target via the existing PATCH /goals/{id}
 * (goalService.update). Target date is not edited here: the API
 * cannot clear a date (exclude_none), so offering it would fake it.
 */
export default function GoalEditForm({ goal, onUpdate, notify, onError, onDone }) {
  const [name, setName] = useState(goal.name)
  const [target, setTarget] = useState(String(goal.target_amount))
  const [error, setError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (!name.trim()) { setError('יש להזין שם ליעד'); return }
    if (!(Number(target) > 0)) { setError('סכום היעד חייב להיות גדול מאפס'); return }
    setError('')
    try {
      await run(async () => {
        await onUpdate(goal.id, {
          name: name.trim(),
          target_amount: Number(target),
        })
        notify('היעד עודכן: ' + name.trim())
        onDone()
      })
    } catch (err) { onError(err.message) }
  }

  return (
    <EditForm onSubmit={submit} aria-label={'עריכת היעד ' + goal.name}
      onKeyDown={e => { if (e.key === 'Escape' && !busy) onDone() }}>
      <EditField>
        <EditLabel htmlFor={`goal-name-${goal.id}`}>שם היעד</EditLabel>
        <Input id={`goal-name-${goal.id}`} value={name} required maxLength={80}
          disabled={busy} autoFocus
          onChange={e => { setName(e.target.value); setError('') }} />
      </EditField>
      <AmountInput label="סכום היעד" value={target} required disabled={busy}
        error={error}
        onChange={value => { setTarget(value); setError('') }} />
      <EditActions>
        <Button $variant="primary" $loading={busy} disabled={busy}>
          {busy ? 'שומר…' : <><Icon name="check" size={16} /> שמור שינויים</>}
        </Button>
        <Button type="button" $variant="ghost" disabled={busy} onClick={onDone}>
          ביטול
        </Button>
      </EditActions>
    </EditForm>
  )
}
