import { useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../../domain/constants.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { getTypeColor } from '../../theme/tokens.js'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import Select from '../ui/Select.jsx'
import { Input } from '../ui/fields.js'
import {
  Field, FieldLabel, FormActions, FormGrid, FormHint, NoteField,
} from './RecurringForm.styles.js'

const DAY_OPTIONS = Array.from({ length: 28 }, (_, i) => ({
  value: i + 1, label: `${i + 1} לחודש`,
}))
const EMPTY = { type: 'expense', category: '', subcategory: '', amount: '', note: '', day_of_month: 1 }

/**
 * Add-recurring-template form. Day of month is capped at 28 in the
 * UI (the backend rejects 29-31), so a template fits every month.
 */
export default function RecurringForm({ structure, onAdd, notify, onError, onDone }) {
  const theme = useTheme()
  const [form, setForm] = useState(EMPTY)
  const [amountError, setAmountError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const categories = useMemo(
    () => Object.keys(structure[form.type] || {}), [structure, form.type])
  const category = form.category || categories[0] || ''
  const subcategories = structure[form.type]?.[category] || []
  const subcategory = form.subcategory || subcategories[0] || ''
  const patch = fields => setForm({ ...form, ...fields })

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (!(Number(form.amount) > 0)) {
      setAmountError('יש להזין סכום גדול מאפס')
      return
    }
    if (!category) return
    setAmountError('')
    const snapshot = form
    setForm({ ...form, amount: '', note: '' })
    try {
      await run(async () => {
        await onAdd({
          ...snapshot, category, subcategory,
          amount: Number(snapshot.amount),
          day_of_month: Math.min(28, Math.max(1, Number(snapshot.day_of_month) || 1)),
        })
        notify('נוספה תנועה קבועה: ' + (subcategory || category) + ' ' + fmt(snapshot.amount))
        onDone?.()
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  return (
    <form onSubmit={submit} aria-label="הוספת תנועה קבועה">
      <FormGrid>
        <Field>
          <FieldLabel as="span">סוג תנועה</FieldLabel>
          <Select disabled={busy} value={form.type} ariaLabel="סוג תנועה"
            onChange={type => patch({ type, category: '', subcategory: '' })}
            options={TRANSACTION_TYPES.map(t => ({
              value: t, label: TYPE_META[t].label,
              icon: TYPE_META[t].icon, color: getTypeColor(theme, t),
            }))} />
        </Field>
        <Field>
          <FieldLabel as="span">קטגוריה</FieldLabel>
          <Select disabled={busy} value={category} ariaLabel="קטגוריה"
            onChange={value => patch({ category: value, subcategory: '' })}
            options={categories.map(c => ({ value: c, label: c, icon: CAT_ICONS[c] }))} />
        </Field>
        <Field>
          <FieldLabel as="span">תת־קטגוריה</FieldLabel>
          <Select disabled={busy} value={subcategory} ariaLabel="תת־קטגוריה"
            onChange={value => patch({ subcategory: value })}
            options={subcategories.map(s => ({ value: s, label: s }))} />
        </Field>
        <AmountInput label="סכום" value={form.amount} required disabled={busy}
          error={amountError}
          onChange={value => { patch({ amount: value }); setAmountError('') }} />
        <Field>
          <FieldLabel as="span">יום בחודש</FieldLabel>
          <Select disabled={busy} value={form.day_of_month} ariaLabel="יום בחודש, עד 28"
            onChange={value => patch({ day_of_month: value })}
            options={DAY_OPTIONS} />
        </Field>
        <NoteField>
          <FieldLabel htmlFor="recurring-note">הערה (לא חובה)</FieldLabel>
          <Input id="recurring-note" placeholder="למשל: שכר דירה" value={form.note}
            disabled={busy} onChange={e => patch({ note: e.target.value })} />
        </NoteField>
      </FormGrid>
      <FormHint>היום מוגבל ל־28 כדי שהתבנית תתאים גם לפברואר.</FormHint>
      <FormActions>
        <Button $variant="primary" $loading={busy} disabled={busy}>
          {busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף קבועה</>}
        </Button>
        <Button type="button" $variant="ghost" disabled={busy} onClick={onDone}>
          ביטול
        </Button>
      </FormActions>
    </form>
  )
}
