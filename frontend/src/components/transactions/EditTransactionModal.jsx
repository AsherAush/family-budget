import { useState } from 'react'
import { useTheme } from 'styled-components'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../../domain/constants.js'
import { getCategoryColor, getTypeColor } from '../../theme/tokens.js'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import Dialog from '../ui/Dialog.jsx'
import { Input } from '../ui/fields.js'
import Select from '../ui/Select.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import {
  Actions, DateInput, Field, Form, SelectField,
} from './EditTransactionModal.styles.js'

/** Edit-transaction dialog, built on the shared Dialog primitive
    (focus trap, Esc, close X, focus restore) + AmountInput. */
export default function EditTransactionModal({ tx, structure, onClose, onSave, notify, onError }) {
  const theme = useTheme()
  const [form, setForm] = useState({
    type: tx.type, category: tx.category, subcategory: tx.subcategory || '',
    amount: tx.amount, note: tx.note || '', date: tx.date,
  })
  const [amountError, setAmountError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const categories = Object.keys(structure[form.type] || {})
  const subcategories = structure[form.type]?.[form.category] || []
  const subcategoryOptions = [
    { value: '', label: '—' },
    ...subcategories.map(s => ({ value: s, label: s })),
    ...(form.subcategory && !subcategories.includes(form.subcategory)
      ? [{ value: form.subcategory, label: form.subcategory }] : []),
  ]

  // Edit form: fields stay filled (context), everything locks while saving.
  const save = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (!(Number(form.amount) > 0)) {
      setAmountError('הסכום חייב להיות גדול מאפס')
      return
    }
    setAmountError('')
    try {
      await run(async () => {
        await onSave(tx.id, { ...form, amount: Number(form.amount) })
        notify('התנועה עודכנה')
        onClose()
      })
    } catch (err) { onError(err.message) }
  }

  return (
    <Dialog open onClose={onClose} title="עריכת תנועה" icon="edit"
            dismissible={!busy}>
      <Form onSubmit={save}>
        <SelectField>סוג
          <Select disabled={busy} value={form.type} ariaLabel="סוג" onChange={type => {
            const category = Object.keys(structure[type] || {})[0] || ''
            setForm({ ...form, type, category, subcategory: structure[type]?.[category]?.[0] || '' })
          }} options={TRANSACTION_TYPES.map(t => ({
            value: t, label: TYPE_META[t].label, icon: TYPE_META[t].icon,
            color: getTypeColor(theme, t),
          }))} />
        </SelectField>
        <SelectField>קטגוריה
          <Select disabled={busy} value={form.category} ariaLabel="קטגוריה"
            onChange={category => setForm({
              ...form, category,
              subcategory: structure[form.type]?.[category]?.[0] || '',
            })}
            options={categories.map(c => ({
              value: c, label: c, icon: CAT_ICONS[c] || 'tag',
              color: getCategoryColor(theme, c),
            }))} />
        </SelectField>
        <SelectField>תת־קטגוריה
          <Select disabled={busy} value={form.subcategory} ariaLabel="תת־קטגוריה"
            onChange={subcategory => setForm({ ...form, subcategory })}
            options={subcategoryOptions} />
        </SelectField>
        <AmountInput label="סכום" required disabled={busy} value={form.amount}
                     error={amountError}
                     onChange={amount => setForm({ ...form, amount })} />
        <Field>הערה
          <Input disabled={busy} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        </Field>
        <Field>תאריך
          <DateInput type="date" required disabled={busy} value={form.date}
                     onChange={e => setForm({ ...form, date: e.target.value })} />
        </Field>
        <Actions>
          <Button type="button" $variant="ghost" disabled={busy} onClick={onClose}>ביטול</Button>
          <Button $variant="primary" $loading={busy} disabled={busy}>
            {busy ? 'שומר…' : 'שמור שינויים'}
          </Button>
        </Actions>
      </Form>
    </Dialog>
  )
}
