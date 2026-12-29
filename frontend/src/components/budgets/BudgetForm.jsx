import { useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { CAT_ICONS } from '../../domain/constants.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { getCategoryColor } from '../../theme/tokens.js'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import Select from '../ui/Select.jsx'
import { Field, FieldLabel, Form, FormHint } from './BudgetForm.styles.js'

/**
 * Set/update a category budget. Picking a category that already
 * has a budget updates it (backend upsert) — the hint says so.
 */
export default function BudgetForm({ budgets, structure, onSetBudget, notify, onError }) {
  const theme = useTheme()
  const expenseCats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', monthly_limit: '' })
  const [limitError, setLimitError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const category = form.category || expenseCats[0] || ''
  const existing = (budgets || []).find(b => b.category === category && !b.subcategory)

  const submit = async e => {
    e.preventDefault()
    if (isBusy() || !category) return
    if (!(Number(form.monthly_limit) > 0)) {
      setLimitError('יש להזין גבול חודשי גדול מאפס')
      return
    }
    setLimitError('')
    const snapshot = form
    setForm({ ...form, monthly_limit: '' })
    try {
      await run(async () => {
        await onSetBudget({
          category, subcategory: '',
          monthly_limit: Number(snapshot.monthly_limit),
        })
        notify((existing ? 'התקציב עודכן: ' : 'נקבע תקציב: ') +
          category + ' · ' + fmt(snapshot.monthly_limit) + ' לחודש')
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  return (
    <Form onSubmit={submit} aria-label="קביעת תקציב חודשי">
      <Field>
        <FieldLabel as="span">קטגוריית הוצאות</FieldLabel>
        <Select disabled={busy} value={category} ariaLabel="קטגוריית הוצאות"
          onChange={value => setForm({ ...form, category: value })}
          options={expenseCats.map(c => ({
            value: c, label: c, icon: CAT_ICONS[c],
            color: getCategoryColor(theme, c),
          }))} />
      </Field>
      <AmountInput label="גבול חודשי" value={form.monthly_limit} required
        disabled={busy} error={limitError}
        onChange={value => { setForm({ ...form, monthly_limit: value }); setLimitError('') }} />
      <Button $variant="primary" $loading={busy} disabled={busy}>
        {busy ? 'שומר…' : <><Icon name="target" size={16} /> {existing ? 'עדכן תקציב' : 'קבע תקציב'}</>}
      </Button>
      <FormHint>
        {existing
          ? `ל${category} כבר יש תקציב של ${fmt(existing.monthly_limit)} לחודש — שמירה כאן תעדכן אותו.`
          : 'הגבול קבוע לכל חודש; הניצול מחושב לפי החודש הנצפה.'}
      </FormHint>
    </Form>
  )
}
