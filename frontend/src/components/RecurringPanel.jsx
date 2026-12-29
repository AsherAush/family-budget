import { useMemo, useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { getTypeColor } from '../theme/tokens.js'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import ErrorState from './ui/ErrorState.jsx'
import Select from './ui/Select.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import { Input } from './ui/fields.js'
import { EmptyState, Muted } from './ui/text.js'
import {
  AmountInput, DayField, DayInput, DeleteButton, Intro, Note, PanelHead,
  PanelTitle, RecurringAmount, RecurringForm, RecurringItem, RecurringList,
  RecurringName, RecurringPanelCard, SelectWrap,
} from './RecurringPanel.styles.js'

/** Recurring templates: list, add, delete, generate this month. */
export default function RecurringPanel({ id, recurring, structure, month, loading, error, onRetry, onAdd, onDelete, onGenerate, notify, onError }) {
  const theme = useTheme()
  const [form, setForm] = useState({ type: 'expense', category: '', subcategory: '', amount: '', note: '', day_of_month: 1 })
  const { busy, run, isBusy } = useAsyncAction()
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const categories = useMemo(() => Object.keys(structure[form.type] || {}), [structure, form.type])
  const category = form.category || categories[0] || ''
  const subcategories = structure[form.type]?.[category] || []
  const subcategory = form.subcategory || subcategories[0] || ''

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category || isBusy()) return
    const snapshot = form
    setForm({ ...form, amount: '', note: '' })
    try {
      await run(async () => {
        await onAdd({ ...snapshot, category, subcategory, amount: Number(snapshot.amount), day_of_month: Number(snapshot.day_of_month) || 1 })
        notify('נוספה תנועה קבועה: ' + (subcategory || category) + ' ' + fmt(snapshot.amount))
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  const generate = async () => {
    if (isBusy()) return
    try {
      await run(async () => {
        const result = await onGenerate()
        notify(result.created ? `נוצרו ${result.created} תנועות קבועות לחודש` : 'לא נוצרו תנועות חדשות, כנראה כבר נוצרו לחודש הזה', result.created ? 'success' : 'info')
      })
    } catch (err) { onError(err.message) }
  }

  const remove = async r => {
    if (deleting.current) return
    if (!window.confirm('למחוק את התנועה הקבועה ' + (r.subcategory || r.category) + '?')) return
    deleting.current = true
    setDeletingId(r.id)
    try { await onDelete(r.id); notify('התבנית נמחקה', 'info') }
    catch (err) { onError(err.message) }
    finally { deleting.current = false; setDeletingId(null) }
  }

  return (
    <RecurringPanelCard id={id}>
      <PanelHead>
        <PanelTitle><Icon name="repeat" /> תנועות קבועות</PanelTitle>
        <Button $variant="primary" disabled={busy || !recurring.length} onClick={generate}>
          {busy ? 'יוצר…' : <><Icon name="zap" size={16} /> צור תנועות קבועות לחודש</>}
        </Button>
      </PanelHead>
      <Intro>שכר דירה, משכורת, מנויים — מגדירים פעם אחת, ובלחיצה הם נכנסים לחודש.</Intro>
      {error && !recurring.length ? (
        <ErrorState title="לא הצלחנו לטעון את התנועות הקבועות" message={error} onRetry={onRetry} />
      ) : loading && !recurring.length ? (
        <EmptyState as="p" role="status" aria-busy="true">טוען תנועות קבועות…</EmptyState>
      ) : recurring.length ? (
        <>
        {error && (
          <ErrorState compact title="הרענון נכשל, מוצגות הקבועות האחרונות"
            message={error} onRetry={onRetry} />
        )}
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
              <DeleteButton title="מחק תבנית" disabled={deletingId !== null}
                aria-label={'מחיקת התנועה הקבועה ' + (r.subcategory || r.category)}
                onClick={() => remove(r)}><Icon name="trash" size={16} /></DeleteButton>
            </RecurringItem>
          ))}
        </RecurringList>
        </>
      ) : (
        <EmptyState as="p"><Icon name="sprout" /> עדיין אין תנועות קבועות. הוסף את הראשונה למטה.</EmptyState>
      )}
      <RecurringForm onSubmit={submit}>
        <SelectWrap>
          <Select disabled={busy} value={form.type} ariaLabel="סוג תנועה"
            onChange={type => setForm({ ...form, type, category: '', subcategory: '' })}
            options={TRANSACTION_TYPES.map(t => ({
              value: t, label: TYPE_META[t].label,
              icon: TYPE_META[t].icon, color: getTypeColor(theme, t),
            }))} />
        </SelectWrap>
        <SelectWrap>
          <Select disabled={busy} value={category} ariaLabel="קטגוריה"
            onChange={value => setForm({ ...form, category: value, subcategory: '' })}
            options={categories.map(c => ({ value: c, label: c, icon: CAT_ICONS[c] }))} />
        </SelectWrap>
        <SelectWrap>
          <Select disabled={busy} value={subcategory} ariaLabel="תת־קטגוריה"
            onChange={value => setForm({ ...form, subcategory: value })}
            options={subcategories.map(s => ({ value: s, label: s }))} />
        </SelectWrap>
        <AmountInput type="number" min="1" placeholder="סכום ₪" value={form.amount} required disabled={busy}
               onChange={e => setForm({ ...form, amount: e.target.value })} />
        <Input placeholder="הערה" value={form.note} disabled={busy} onChange={e => setForm({ ...form, note: e.target.value })} />
        <DayField>יום
          <DayInput type="number" min="1" max="31" value={form.day_of_month} disabled={busy}
                 onChange={e => setForm({ ...form, day_of_month: e.target.value })} />
        </DayField>
        <Button $variant="primary" disabled={busy}>{busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף קבועה</>}</Button>
      </RecurringForm>
    </RecurringPanelCard>
  )
}
