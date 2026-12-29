import { useMemo, useState } from 'react'
import { useTheme } from 'styled-components'
import { getCategoryColor } from '../../theme/tokens.js'
import { dateInMonth, fmt } from '../../utils/format.js'
import { CAT_ICONS } from '../../domain/constants.js'
import { Button } from '../../components/ui/Button.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import Select from '../../components/ui/Select.jsx'
import { QuickForm, SelectWrap, AmountInput, NoteInput } from './QuickExpense.styles.js'

/** Fast expense entry from the home screen; dated in the viewed month. */
export default function QuickExpense({ structure, month, onAdd, notify, onError, onClose }) {
  const theme = useTheme()
  const cats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', subcategory: '', amount: '', note: '' })
  const { busy, run, isBusy } = useAsyncAction()
  const category = form.category || cats[0] || ''
  const subs = structure.expense?.[category] || []
  const subcategory = form.subcategory || subs[0] || ''
  const catColor = getCategoryColor(theme, category)

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category || isBusy()) return
    const snapshot = form
    setForm({ ...form, amount: '', note: '' })
    try {
      await run(async () => {
        await onAdd({ type: 'expense', category, subcategory, amount: Number(snapshot.amount), note: snapshot.note, date: dateInMonth(month) })
        notify('נוספה הוצאה: ' + (subcategory || category) + ' ' + fmt(snapshot.amount))
        onClose()
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  return (
    <QuickForm onSubmit={submit}>
      <SelectWrap>
        <Select disabled={busy}
          value={category}
          onChange={value => setForm({ ...form, category: value, subcategory: '' })}
          options={cats.map(c => ({
            value: c, label: c, icon: CAT_ICONS[c], color: getCategoryColor(theme, c),
          }))}
          ariaLabel="קטגוריה"
        />
      </SelectWrap>
      <SelectWrap>
        <Select disabled={busy}
          value={subcategory}
          onChange={value => setForm({ ...form, subcategory: value })}
          options={subs.map(s => ({ value: s, label: s, color: catColor }))}
          ariaLabel="תת־קטגוריה"
        />
      </SelectWrap>
      <AmountInput type="number" min="1" placeholder="סכום ₪" autoFocus required disabled={busy} value={form.amount}
             onChange={e => setForm({ ...form, amount: e.target.value })} />
      <NoteInput placeholder="הערה (איזו חנות?)" disabled={busy} value={form.note}
             onChange={e => setForm({ ...form, note: e.target.value })} />
      <Button $variant="primary" disabled={busy}>{busy ? 'שומר…' : 'הוסף'}</Button>
      <Button type="button" $variant="ghost" disabled={busy} onClick={onClose}>ביטול</Button>
    </QuickForm>
  )
}
