import { useMemo, useState } from 'react'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import Select from './ui/Select.jsx'
import { Input } from './ui/fields.js'
import { EmptyState, Muted } from './ui/text.js'
import {
  AmountInput, DayField, DayInput, DeleteButton, Intro, Note, PanelHead,
  PanelTitle, RecurringAmount, RecurringForm, RecurringItem, RecurringList,
  RecurringName, RecurringPanelCard, SelectWrap,
} from './RecurringPanel.styles.js'

/** Recurring templates: list, add, delete, generate this month. */
export default function RecurringPanel({ id, recurring, structure, month, onAdd, onDelete, onGenerate, notify, onError }) {
  const [form, setForm] = useState({ type: 'expense', category: '', subcategory: '', amount: '', note: '', day_of_month: 1 })
  const [busy, setBusy] = useState(false)
  const categories = useMemo(() => Object.keys(structure[form.type] || {}), [structure, form.type])
  const category = form.category || categories[0] || ''
  const subcategories = structure[form.type]?.[category] || []
  const subcategory = form.subcategory || subcategories[0] || ''

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category) return
    setBusy(true)
    try {
      await onAdd({ ...form, category, subcategory, amount: Number(form.amount), day_of_month: Number(form.day_of_month) || 1 })
      notify('נוספה תנועה קבועה: ' + (subcategory || category) + ' ' + fmt(form.amount))
      setForm({ ...form, amount: '', note: '' })
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  const generate = async () => {
    setBusy(true)
    try {
      const result = await onGenerate()
      notify(result.created ? `נוצרו ${result.created} תנועות קבועות לחודש` : 'לא נוצרו תנועות חדשות, כנראה כבר נוצרו לחודש הזה', result.created ? 'success' : 'info')
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <RecurringPanelCard id={id}>
      <PanelHead>
        <PanelTitle><Icon name="repeat" /> תנועות קבועות</PanelTitle>
        <Button $variant="primary" disabled={busy || !recurring.length} onClick={generate}>
          <Icon name="zap" size={16} /> צור תנועות קבועות לחודש
        </Button>
      </PanelHead>
      <Intro>שכר דירה, משכורת, מנויים — מגדירים פעם אחת, ובלחיצה הם נכנסים לחודש.</Intro>
      {recurring.length ? (
        <RecurringList>
          {recurring.map(r => (
            <RecurringItem key={r.id}>
              <RecurringName>
                {CAT_ICONS[r.category]
                  ? <CategoryIcon category={r.category} size={16} />
                  : <Icon name={TYPE_META[r.type]?.icon || 'tag'} size={16} />} {r.subcategory || r.category}
                {r.note ? <Note> · {r.note}</Note> : null}
              </RecurringName>
              <Muted>ב־{r.day_of_month} לחודש</Muted>
              <RecurringAmount $type={r.type}>{r.type === 'expense' ? '−' : '+'}{fmt(r.amount)}</RecurringAmount>
              <DeleteButton title="מחק תבנית" aria-label={'מחיקת התנועה הקבועה ' + (r.subcategory || r.category)} onClick={async () => {
                if (!window.confirm('למחוק את התנועה הקבועה ' + (r.subcategory || r.category) + '?')) return
                try { await onDelete(r.id); notify('התבנית נמחקה', 'info') } catch (err) { onError(err.message) }
              }}><Icon name="trash" size={16} /></DeleteButton>
            </RecurringItem>
          ))}
        </RecurringList>
      ) : (
        <EmptyState as="p"><Icon name="sprout" /> עדיין אין תנועות קבועות. הוסף את הראשונה למטה.</EmptyState>
      )}
      <RecurringForm onSubmit={submit}>
        <SelectWrap>
          <Select value={form.type} ariaLabel="סוג תנועה"
            onChange={type => setForm({ ...form, type, category: '', subcategory: '' })}
            options={TRANSACTION_TYPES.map(t => ({
              value: t, label: TYPE_META[t].label,
              icon: TYPE_META[t].icon, color: TYPE_META[t].color,
            }))} />
        </SelectWrap>
        <SelectWrap>
          <Select value={category} ariaLabel="קטגוריה"
            onChange={value => setForm({ ...form, category: value, subcategory: '' })}
            options={categories.map(c => ({ value: c, label: c, icon: CAT_ICONS[c] }))} />
        </SelectWrap>
        <SelectWrap>
          <Select value={subcategory} ariaLabel="תת־קטגוריה"
            onChange={value => setForm({ ...form, subcategory: value })}
            options={subcategories.map(s => ({ value: s, label: s }))} />
        </SelectWrap>
        <AmountInput type="number" min="1" placeholder="סכום ₪" value={form.amount} required
               onChange={e => setForm({ ...form, amount: e.target.value })} />
        <Input placeholder="הערה" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        <DayField>יום
          <DayInput type="number" min="1" max="31" value={form.day_of_month}
                 onChange={e => setForm({ ...form, day_of_month: e.target.value })} />
        </DayField>
        <Button $variant="primary" disabled={busy}><Icon name="plus" size={16} /> הוסף קבועה</Button>
      </RecurringForm>
    </RecurringPanelCard>
  )
}
