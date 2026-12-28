import { useMemo, useState } from 'react'
import { fmt, today } from '../../utils/format.js'
import { CAT_ICONS, PALETTE } from '../../domain/constants.js'
import { Button } from '../../components/ui/Button.jsx'
import Select from '../../components/ui/Select.jsx'
import { QuickForm, SelectWrap, AmountInput, NoteInput } from './QuickExpense.styles.js'

/** Fast expense entry from the home screen. */
export default function QuickExpense({ structure, onAdd, notify, onError, onClose }) {
  const cats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', subcategory: '', amount: '', note: '' })
  const [busy, setBusy] = useState(false)
  const category = form.category || cats[0] || ''
  const subs = structure.expense?.[category] || []
  const subcategory = form.subcategory || subs[0] || ''
  const catColor = PALETTE[Math.max(cats.indexOf(category), 0) % PALETTE.length]

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category) return
    setBusy(true)
    try {
      await onAdd({ type: 'expense', category, subcategory, amount: Number(form.amount), note: form.note, date: today() })
      notify('נוספה הוצאה: ' + (subcategory || category) + ' ' + fmt(form.amount))
      onClose()
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <QuickForm onSubmit={submit}>
      <SelectWrap>
        <Select
          value={category}
          onChange={value => setForm({ ...form, category: value, subcategory: '' })}
          options={cats.map((c, i) => ({
            value: c, label: c, icon: CAT_ICONS[c], color: PALETTE[i % PALETTE.length],
          }))}
          ariaLabel="קטגוריה"
        />
      </SelectWrap>
      <SelectWrap>
        <Select
          value={subcategory}
          onChange={value => setForm({ ...form, subcategory: value })}
          options={subs.map(s => ({ value: s, label: s, color: catColor }))}
          ariaLabel="תת־קטגוריה"
        />
      </SelectWrap>
      <AmountInput type="number" min="1" placeholder="סכום ₪" autoFocus required value={form.amount}
             onChange={e => setForm({ ...form, amount: e.target.value })} />
      <NoteInput placeholder="הערה (איזו חנות?)" value={form.note}
             onChange={e => setForm({ ...form, note: e.target.value })} />
      <Button $variant="primary" disabled={busy}>הוסף</Button>
      <Button type="button" $variant="ghost" onClick={onClose}>ביטול</Button>
    </QuickForm>
  )
}
