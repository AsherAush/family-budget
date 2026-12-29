import { useEffect, useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { CAT_ICONS, TYPE_META } from '../../domain/constants.js'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { getCategoryColor } from '../../theme/tokens.js'
import { dateInMonth, fmt, monthLabel } from '../../utils/format.js'
import Icon from '../../components/icons/Icon.jsx'
import AmountInput from '../../components/ui/AmountInput.jsx'
import { Button } from '../../components/ui/Button.jsx'
import Panel from '../../components/ui/Panel.jsx'
import Select from '../../components/ui/Select.jsx'
import SmartCategorizeField from '../../components/shell/SmartCategorizeField.jsx'
import {
  DateInput, Field, Form, Hint, NoteInput, SelectWrap,
  TypeButton, TypeGroup,
} from './QuickAdd.styles.js'

// Task order: הוצאה / הכנסה / חיסכון (expense is the daily default),
// matching the global add dialog.
const TYPES = ['expense', 'income', 'saving']

/**
 * Fast transaction entry from home, for any type. The date defaults
 * inside the viewed month (dateInMonth) and follows month changes
 * until the user picks a date by hand — it never silently lands in
 * the current month while viewing another one. Same submit discipline
 * as before: double-submit guard, amount/note cleared on click,
 * restored on error.
 */
export default function QuickAdd({ structure, month, onAdd, notify, onError, onClose }) {
  const theme = useTheme()
  const [form, setForm] = useState({
    type: 'expense', category: '', subcategory: '', amount: '', note: '',
    date: dateInMonth(month),
  })
  const [dateTouched, setDateTouched] = useState(false)
  const [amountError, setAmountError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()

  useEffect(() => {
    if (!dateTouched) setForm(f => ({ ...f, date: dateInMonth(month) }))
  }, [month, dateTouched])

  const cats = useMemo(
    () => Object.keys(structure[form.type] || {}), [structure, form.type])
  const category = form.category && cats.includes(form.category)
    ? form.category : cats[0] || ''
  const subs = structure[form.type]?.[category] || []
  const subcategory = form.subcategory || subs[0] || ''
  const catColor = getCategoryColor(theme, category)

  const pickType = type => setForm({ ...form, type, category: '', subcategory: '' })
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

  const submit = async e => {
    e.preventDefault()
    if (isBusy()) return
    if (!(Number(form.amount) > 0)) {
      setAmountError('הסכום חייב להיות גדול מאפס')
      return
    }
    if (!category || !form.date) return
    setAmountError('')
    const snapshot = { ...form, category, subcategory }
    setForm({ ...form, amount: '', note: '' }); setSmart('')
    try {
      await run(async () => {
        await onAdd({
          type: snapshot.type, category, subcategory,
          amount: Number(snapshot.amount), note: snapshot.note, date: snapshot.date,
        })
        const when = snapshot.date.slice(0, 7) !== month
          ? ' · ' + monthLabel(snapshot.date.slice(0, 7)) : ''
        notify('נוספה ' + TYPE_META[snapshot.type].singular + ': ' +
          (subcategory || category) + ' ' + fmt(snapshot.amount) + when)
        onClose()
      })
    } catch (err) { setForm(snapshot); setSmart(snapshot.note || ''); onError(err.message) }
  }

  return (
    <Panel title="הוספה מהירה" icon="plus">
      <Form onSubmit={submit}>
        <SmartCategorizeField value={smart} disabled={busy} onChange={applySmart} />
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
        <SelectWrap>
          <Select
            disabled={busy}
            value={category}
            onChange={value => setForm({ ...form, category: value, subcategory: '' })}
            options={cats.map(c => ({
              value: c, label: c, icon: CAT_ICONS[c] || 'tag',
              color: getCategoryColor(theme, c),
            }))}
            ariaLabel="קטגוריה"
          />
        </SelectWrap>
        <SelectWrap>
          <Select
            disabled={busy}
            value={subcategory}
            onChange={value => setForm({ ...form, subcategory: value })}
            options={[...subs.map(s => ({ value: s, label: s, color: catColor })),
              ...(subcategory && !subs.includes(subcategory)
                ? [{ value: subcategory, label: subcategory, color: catColor }] : [])]}
            ariaLabel="תת־קטגוריה"
          />
        </SelectWrap>
        <AmountInput
          label="סכום"
          hideLabel
          required
          autoFocus
          disabled={busy}
          value={form.amount}
          error={amountError}
          onChange={amount => setForm({ ...form, amount })}
        />
        <NoteInput
          placeholder="הערה (איזו חנות?)"
          aria-label="הערה"
          disabled={busy}
          value={form.note}
          onChange={e => setForm({ ...form, note: e.target.value })}
        />
        <Field>
          תאריך
          <DateInput
            type="date"
            required
            disabled={busy}
            value={form.date}
            onChange={e => { setDateTouched(true); setForm({ ...form, date: e.target.value }) }}
          />
        </Field>
        <Button $variant="primary" $loading={busy} disabled={busy}>
          {busy ? 'שומר…' : 'הוסף ' + TYPE_META[form.type].singular}
        </Button>
        <Button type="button" $variant="ghost" disabled={busy} onClick={onClose}>
          ביטול
        </Button>
      </Form>
      <Hint>התאריך מתחיל בחודש הנצפה ({monthLabel(month)}) — אפשר לשנות אותו.</Hint>
    </Panel>
  )
}
