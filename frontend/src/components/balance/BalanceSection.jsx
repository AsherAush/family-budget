import { useRef, useState } from 'react'
import { useAsyncAction } from '../../hooks/useAsyncAction.js'
import { fmt } from '../../utils/format.js'
import Icon from '../icons/Icon.jsx'
import AmountInput from '../ui/AmountInput.jsx'
import { Button } from '../ui/Button.jsx'
import { Chip } from '../ui/Chip.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import { Input } from '../ui/fields.js'
import { useConfirmDialog } from '../ui/useConfirmDialog.jsx'
import {
  AmtCell, BalForm, BalanceCard, BalanceTitle, BalanceTotal, DelCell,
  DeleteButton, Field, FieldLabel, ItemList, NameCell, SuggestionRow,
  TotalRow,
} from '../BalanceView.styles.js'

/**
 * One balance section (assets or liabilities): item list, suggestion
 * chips (picking one focuses the amount field), add form with the
 * shared AmountInput, delete with confirmation. There is no edit
 * endpoint for balance items, so updating means delete + re-add.
 */
export default function BalanceSection({ section, items, total, onAdd, onDelete, notify, onError }) {
  const [form, setForm] = useState({ name: '', amount: '' })
  const [amountError, setAmountError] = useState('')
  const { busy, run, isBusy } = useAsyncAction()
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const amountId = `balance-amount-${section.kind}`
  const [confirm, confirmDialog] = useConfirmDialog()
  const patch = fields => setForm({ ...form, ...fields })

  const pickSuggestion = name => {
    patch({ name })
    // Move straight to the amount so the chip is one tap from done.
    requestAnimationFrame(() => document.getElementById(amountId)?.focus())
  }

  const submit = async e => {
    e.preventDefault()
    if (isBusy() || !form.name.trim()) return
    if (!(Number(form.amount) > 0)) {
      setAmountError('יש להזין סכום גדול מאפס')
      return
    }
    setAmountError('')
    const snapshot = form
    setForm({ name: '', amount: '' })
    try {
      await run(async () => {
        await onAdd({
          kind: section.kind,
          name: snapshot.name.trim(),
          amount: Number(snapshot.amount),
        })
        notify(`נוסף ל${section.title}: ${snapshot.name.trim()} · ${fmt(snapshot.amount)}`)
      })
    } catch (err) { setForm(snapshot); onError(err.message) }
  }

  const remove = async item => {
    if (deleting.current) return
    const ok = await confirm({
      title: 'מחיקת פריט מהמאזן',
      message: `למחוק את "${item.name}" (${fmt(item.amount)}) מ${section.title}? השווי הנקי יתעדכן מיד.`,
      confirmLabel: 'מחק פריט',
      danger: true,
    })
    if (!ok) return
    deleting.current = true
    setDeletingId(item.id)
    try {
      await onDelete(item.id)
      notify('הפריט נמחק מהמאזן', 'info')
    } catch (err) { onError(err.message) }
    finally { deleting.current = false; setDeletingId(null) }
  }

  const suggestions = section.suggestions.filter(
    name => !items.some(item => item.name === name))

  return (
    <BalanceCard>
      <BalanceTitle>
        <span><Icon name={section.kind === 'asset' ? 'piggy' : 'receipt'} /> {section.title}</span>
        <BalanceTotal $kind={section.kind}>{fmt(total)}</BalanceTotal>
      </BalanceTitle>
      {items.length ? (
        <ItemList>
          {items.map(item => (
            <li key={item.id}>
              <NameCell>{item.name}</NameCell>
              <AmtCell>{fmt(item.amount)}</AmtCell>
              <DelCell>
                <DeleteButton type="button" disabled={deletingId !== null}
                  aria-label={'מחיקת ' + item.name + ' מ' + section.title}
                  onClick={() => remove(item)}>
                  <Icon name="trash" size={16} />
                </DeleteButton>
              </DelCell>
            </li>
          ))}
          <TotalRow>
            <NameCell>סך הכל {section.title}</NameCell>
            <AmtCell>{fmt(total)}</AmtCell>
            <DelCell aria-hidden="true" />
          </TotalRow>
        </ItemList>
      ) : (
        <EmptyState compact
          icon={section.kind === 'asset' ? 'piggy' : 'receipt'}
          title={`עדיין אין ${section.title}`}
          description={section.kind === 'asset'
            ? 'הוסף למשל סכום בעו"ש, קרן חירום או תיק השקעות.'
            : 'הוסף למשל משכנתא, הלוואה או חוב לחברת אשראי.'}
        />
      )}
      {suggestions.length > 0 && (
        <SuggestionRow aria-label={'הצעות ל' + section.title}>
          {suggestions.map(name => (
            <Chip key={name} type="button" $dashed disabled={busy}
              onClick={() => pickSuggestion(name)}>
              {name}
            </Chip>
          ))}
        </SuggestionRow>
      )}
      <BalForm onSubmit={submit} aria-label={'הוספת פריט ל' + section.title}>
        <Field>
          <FieldLabel htmlFor={`balance-name-${section.kind}`}>שם הפריט</FieldLabel>
          <Input id={`balance-name-${section.kind}`}
            placeholder={section.kind === 'asset' ? 'למשל: קרן חירום' : 'למשל: משכנתא'}
            value={form.name} required disabled={busy}
            onChange={e => patch({ name: e.target.value })} />
        </Field>
        <AmountInput id={amountId} label="סכום" value={form.amount} required
          disabled={busy} error={amountError}
          onChange={value => { patch({ amount: value }); setAmountError('') }} />
        <Button $variant="primary" $loading={busy} disabled={busy}>
          {busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף</>}
        </Button>
      </BalForm>
      {confirmDialog}
    </BalanceCard>
  )
}
