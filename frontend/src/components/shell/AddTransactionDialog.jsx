import { useEffect, useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { CAT_ICONS, TYPE_META } from '../../domain/constants.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { getCategoryColor } from '../../theme/tokens.js'
import { dateInMonth, fmt, formatDate } from '../../utils/format.js'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import Dialog from '../ui/Dialog.jsx'
import Select from '../ui/Select.jsx'
import Icon from '../icons/Icon.jsx'
import SmartCategorizeField from './SmartCategorizeField.jsx'
import {
  Actions, DateInput, Field, Form, FormError, SelectField, TextInput,
  TypeButton, TypeGroup,
} from './AddTransactionDialog.styles.js'

// Task order: הוצאה / הכנסה / חיסכון (expense is the daily default).
const TYPES = ['expense', 'income', 'saving']
const AMOUNT_ID = 'add-transaction-amount'

/**
 * Global add-transaction dialog, reachable from the sidebar, the
 * mobile center button and anywhere else the shell offers it.
 * Mounted fresh on each open, so the date defaults to
 * dateInMonth(viewedMonth) every time. Same submit discipline as the
 * inline forms: double-submit guard, amount/note cleared on click,
 * restored on error (shown inline, inside the dialog). Success
 * toasts and reloads through the existing addTransaction flow.
 */
export default function AddTransactionDialog({ month, structure, onAdd, onClose, notify }) {
  const theme = useTheme()
  const firstCategory = type => Object.keys(structure[type] || {})[0] || ''
  const firstSub = (type, category) => structure[type]?.[category]?.[0] || ''
  const [form, setForm] = useState(() => {
    const category = firstCategory('expense')
    return {
      type: 'expense', category, subcategory: firstSub('expense', category),
      amount: '', note: '', date: dateInMonth(month),
    }
  })
  const [amountError, setAmountError] = useState('')
  const [formError, setFormError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()

  // Amount first: runs after Dialog's own initial-focus effect.
  useEffect(() => { document.getElementById(AMOUNT_ID)?.focus() }, [])

  const categories = useMemo(
    () => Object.keys(structure[form.type] || {}), [structure, form.type])
  const subcategories = structure[form.type]?.[form.category] || []

  const [smart, setSmart] = useState('')
  const applySmart = (text, suggestion) => {
    setSmart(text)
    setForm(f => {
      const next = { ...f, note: text }
      if (suggestion && structure[suggestion.type]?.[suggestion.category]) {
        next.type = suggestion.type
        next.category = suggestion.category
        next.subcategory = suggestion.subcategory || ''
      }
      return next
    })
  }

  const pickType = type => {
    const category = firstCategory(type)
    setForm({ ...form, type, category, subcategory: firstSub(type, category) })
  }

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (!(Number(form.amount) > 0)) {
      setAmountError('הסכום חייב להיות גדול מאפס')
      document.getElementById(AMOUNT_ID)?.focus()
      return
    }
    if (!form.category || !form.date) {
      setFormError('חסרים פרטים — בדוק קטגוריה ותאריך')
      return
    }
    setAmountError('')
    setFormError('')
    const snapshot = form
    setForm({ ...form, amount: '', note: '' }); setSmart('')
    try {
      await run(async () => {
        await onAdd({ ...snapshot, amount: Number(snapshot.amount) })
        const where = snapshot.subcategory || snapshot.category
        const when = snapshot.date.slice(0, 7) !== month
          ? ' · ' + formatDate(snapshot.date)
          : ''
        notify('נוספה ' + TYPE_META[snapshot.type].singular + ': ' +
          where + ' ' + fmt(snapshot.amount) + when)
        onClose()
      })
    } catch (err) {
      setForm(snapshot); setSmart(snapshot.note || '')
      setFormError(err.message || 'ההוספה נכשלה, נסה שוב')
    }
  }

  return (
    <Dialog
      open
      onClose={onClose}
      title="הוספת תנועה"
      icon="plus"
      dismissible={!busy}
    >
      <Form onSubmit={submit}>
        <SmartCategorizeField value={smart} disabled={busy} onChange={applySmart} />
        <SelectField>
          סוג
          <TypeGroup role="radiogroup" aria-label="סוג תנועה">
            {TYPES.map(type => (
              <TypeButton
                key={type}
                type="button"
                role="radio"
                aria-checked={form.type === type}
                $selected={form.type === type}
                $tone={type}
                disabled={busy}
                onClick={() => pickType(type)}
              >
                <Icon name={TYPE_META[type].icon} size={17} />
                {TYPE_META[type].singular}
              </TypeButton>
            ))}
          </TypeGroup>
        </SelectField>

        <AmountInput
          id={AMOUNT_ID}
          label="סכום"
          required
          disabled={busy}
          value={form.amount}
          error={amountError}
          onChange={amount => setForm({ ...form, amount })}
        />

        <SelectField>
          קטגוריה
          <Select
            disabled={busy}
            value={form.category}
            ariaLabel="קטגוריה"
            onChange={category => setForm({
              ...form, category, subcategory: firstSub(form.type, category),
            })}
            options={categories.map(c => ({
              value: c, label: c, icon: CAT_ICONS[c] || 'tag',
              color: getCategoryColor(theme, c),
            }))}
          />
        </SelectField>

        <SelectField>
          תת־קטגוריה
          <Select
            disabled={busy}
            value={form.subcategory}
            ariaLabel="תת־קטגוריה"
            onChange={subcategory => setForm({ ...form, subcategory })}
            options={[
              { value: '', label: '—' },
              ...subcategories.map(s => ({ value: s, label: s })),
              ...(form.subcategory && !subcategories.includes(form.subcategory)
                ? [{ value: form.subcategory, label: form.subcategory }] : []),
            ]}
          />
        </SelectField>

        <Field>
          הערה (לא חובה)
          <TextInput
            disabled={busy}
            value={form.note}
            placeholder="איזו חנות?"
            onChange={e => setForm({ ...form, note: e.target.value })}
          />
        </Field>

        <Field>
          תאריך
          <DateInput
            type="date"
            required
            disabled={busy}
            value={form.date}
            onChange={e => setForm({ ...form, date: e.target.value })}
          />
        </Field>

        {formError && <FormError role="alert">{formError}</FormError>}

        <Actions>
          <Button type="button" $variant="ghost" disabled={busy} onClick={onClose}>
            ביטול
          </Button>
          <Button $variant="primary" $loading={busy} disabled={busy}>
            {busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוספת תנועה</>}
          </Button>
        </Actions>
      </Form>
    </Dialog>
  )
}
