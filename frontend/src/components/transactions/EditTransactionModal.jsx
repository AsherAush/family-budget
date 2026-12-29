import { useEffect, useRef, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { CAT_ICONS, TRANSACTION_TYPES, TYPE_META } from '../../domain/constants.js'
import { Button } from '../ui/Button.jsx'
import { Input } from '../ui/fields.js'
import Select from '../ui/Select.jsx'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import {
  Actions, Backdrop, DateInput, Field, Modal, SelectField, Title,
} from './EditTransactionModal.styles.js'

export default function EditTransactionModal({ tx, structure, onClose, onSave, notify, onError }) {
  const [form, setForm] = useState({
    type: tx.type, category: tx.category, subcategory: tx.subcategory || '',
    amount: tx.amount, note: tx.note || '', date: tx.date,
  })
  const { busy, run, isBusy } = useAsyncAction()
  const modalRef = useRef(null)
  const categories = Object.keys(structure[form.type] || {})
  const subcategories = structure[form.type]?.[form.category] || []
  const subcategoryOptions = [
    { value: '', label: '—' },
    ...subcategories.map(s => ({ value: s, label: s })),
    ...(form.subcategory && !subcategories.includes(form.subcategory)
      ? [{ value: form.subcategory, label: form.subcategory }] : []),
  ]

  // Move focus into the dialog on open, restore it to the opener on close.
  useEffect(() => {
    const opener = document.activeElement
    modalRef.current?.focus()
    return () => opener?.focus?.()
  }, [])

  useEffect(() => {
    const onKey = e => {
      // Esc first closes an open custom dropdown, then the modal itself.
      if (e.key === 'Escape' &&
          document.activeElement?.getAttribute?.('aria-expanded') !== 'true') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  // Edit form: fields stay filled (context), everything locks while saving.
  const save = async e => {
    e.preventDefault()
    if (isBusy()) return
    try {
      await run(async () => {
        await onSave(tx.id, { ...form, amount: Number(form.amount) })
        notify('התנועה עודכנה')
        onClose()
      })
    } catch (err) { onError(err.message) }
  }

  return (
    <Backdrop onClick={() => !busy && onClose()}>
      <Modal ref={modalRef} tabIndex={-1} role="dialog" aria-modal="true"
             aria-label="עריכת תנועה"
             onClick={e => e.stopPropagation()} onSubmit={save}>
        <Title><Icon name="edit" size={20} /> עריכת תנועה</Title>
        <SelectField>סוג
          <Select disabled={busy} value={form.type} ariaLabel="סוג" onChange={type => {
            const category = Object.keys(structure[type] || {})[0] || ''
            setForm({ ...form, type, category, subcategory: structure[type]?.[category]?.[0] || '' })
          }} options={TRANSACTION_TYPES.map(t => ({
            value: t, label: TYPE_META[t].label, icon: TYPE_META[t].icon,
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
            }))} />
        </SelectField>
        <SelectField>תת־קטגוריה
          <Select disabled={busy} value={form.subcategory} ariaLabel="תת־קטגוריה"
            onChange={subcategory => setForm({ ...form, subcategory })}
            options={subcategoryOptions} />
        </SelectField>
        <Field>סכום ₪
          <Input type="number" min="0.01" step="0.01" required disabled={busy} value={form.amount}
                 onChange={e => setForm({ ...form, amount: e.target.value })} />
        </Field>
        <Field>הערה
          <Input disabled={busy} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
        </Field>
        <Field>תאריך
          <DateInput type="date" required disabled={busy} value={form.date}
                     onChange={e => setForm({ ...form, date: e.target.value })} />
        </Field>
        <Actions>
          <Button type="button" $variant="ghost" disabled={busy} onClick={onClose}>ביטול</Button>
          <Button $variant="primary" disabled={busy}>{busy ? 'שומר…' : 'שמור שינויים'}</Button>
        </Actions>
      </Modal>
    </Backdrop>
  )
}
