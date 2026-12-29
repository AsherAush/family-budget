import { useRef, useState } from 'react'
import { useTheme } from 'styled-components'
import { BALANCE_SECTIONS } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { Chip } from './ui/Chip.jsx'
import ErrorState from './ui/ErrorState.jsx'
import PageSkeleton from './ui/PageSkeleton.jsx'
import { useAsyncAction } from '../hooks/useAsyncAction.js'
import {
  AmtCell, AmountInput, BalForm, BalanceCard, BalanceGrid, BalanceTitle,
  BalanceTotal, ChartLegend, DelCell, DeleteButton, EmptyCell, LegendDot,
  NameInput, NetWorth, NetWorthLabel, NetWorthSub, NetWorthValue,
  RatioBar, RatioFill, SuggestionRow, SummaryTable, TotalRow,
} from './BalanceView.styles.js'

function NetWorthCard({ balance }) {
  const theme = useTheme()
  const total = balance.total_assets + balance.total_liabilities
  const assetPct = total ? balance.total_assets / total * 100 : 50
  const liabilityPct = total ? balance.total_liabilities / total * 100 : 50
  return (
    <NetWorth>
      <NetWorthLabel><Icon name="scale" size={16} /> שווי נקי</NetWorthLabel>
      <NetWorthValue $neg={balance.net_worth < 0}>{fmt(balance.net_worth)}</NetWorthValue>
      <NetWorthSub>נכסים {fmt(balance.total_assets)} − התחייבויות {fmt(balance.total_liabilities)}</NetWorthSub>
      <RatioBar>
        <RatioFill $tone="assets" $width={assetPct} />
        <RatioFill $tone="liabilities" $width={liabilityPct} />
      </RatioBar>
      <ChartLegend><LegendDot $color={theme.green} /> נכסים
        <LegendDot $color={theme.red} $spaced /> התחייבויות</ChartLegend>
    </NetWorth>
  )
}

function BalanceSection({ section, items, total, onAdd, onDelete, onError }) {
  const [form, setForm] = useState({ name: '', amount: '' })
  const { busy, run, isBusy } = useAsyncAction()
  const [deletingId, setDeletingId] = useState(null)
  const deleting = useRef(false)
  const patch = fields => setForm({ ...form, ...fields })

  const submit = async () => {
    if (!form.name.trim() || !form.amount || isBusy()) return
    const snapshot = form
    setForm({ name: '', amount: '' })
    try {
      await run(() => onAdd({ kind: section.kind, name: snapshot.name.trim(), amount: Number(snapshot.amount) }))
    } catch (e) {
      setForm(snapshot)
      onError(e.message)
    }
  }

  const remove = async id => {
    if (deleting.current) return
    deleting.current = true
    setDeletingId(id)
    try { await onDelete(id) } catch (e) { onError(e.message) }
    finally { deleting.current = false; setDeletingId(null) }
  }

  return (
    <BalanceCard>
      <BalanceTitle><span><Icon name={section.kind === 'asset' ? 'piggy' : 'receipt'} /> {section.title}</span><BalanceTotal $kind={section.kind}>{fmt(total)}</BalanceTotal></BalanceTitle>
      <SummaryTable>
        <tbody>
          {items.map(it => (
            <tr key={it.id}><td>{it.name}</td><AmtCell>{fmt(it.amount)}</AmtCell>
              <DelCell><DeleteButton title="מחיקה" disabled={deletingId !== null} aria-label={'מחיקת ' + it.name} onClick={() => remove(it.id)}><Icon name="x" size={16} /></DeleteButton></DelCell></tr>
          ))}
          {!items.length && <tr><EmptyCell colSpan="3">עדיין ריק, הוסף למטה</EmptyCell></tr>}
          <TotalRow><td>סך הכל</td><AmtCell>{fmt(total)}</AmtCell><td></td></TotalRow>
        </tbody>
      </SummaryTable>
      <SuggestionRow>
        {section.suggestions.filter(n => !items.some(it => it.name === n)).map(n => (
          <Chip key={n} type="button" $dashed disabled={busy} onClick={() => patch({ name: n })}>{n}</Chip>
        ))}
      </SuggestionRow>
      <BalForm onSubmit={e => { e.preventDefault(); submit() }}>
        <NameInput placeholder="שם" value={form.name} required disabled={busy}
               onChange={e => patch({ name: e.target.value })} />
        <AmountInput type="number" min="0" step="0.01" placeholder="סכום ₪" value={form.amount} required disabled={busy}
               onChange={e => patch({ amount: e.target.value })} />
        <Button $variant="primary" disabled={busy}>{busy ? 'שומר…' : <><Icon name="plus" size={16} /> הוסף</>}</Button>
      </BalForm>
    </BalanceCard>
  )
}

export default function BalanceView({ balance, loading, error, onRetry, onAdd, onDelete, onError }) {
  if (error && !balance) {
    return <ErrorState title="לא הצלחנו לטעון את המאזן" message={error} onRetry={onRetry} />
  }
  if (!balance) return <PageSkeleton label="טוען את המאזן…" />
  const dataByKind = {
    asset: { items: balance.assets, total: balance.total_assets },
    liability: { items: balance.liabilities, total: balance.total_liabilities },
  }
  return (
    <>
      {error && (
        <ErrorState compact title="הרענון נכשל, מוצג המאזן האחרון"
          message={error} onRetry={onRetry} />
      )}
      <NetWorthCard balance={balance} />
      <BalanceGrid>
        {BALANCE_SECTIONS.map(section => (
          <BalanceSection
            key={section.kind}
            section={section}
            items={dataByKind[section.kind].items}
            total={dataByKind[section.kind].total}
            onAdd={onAdd}
            onDelete={onDelete}
            onError={onError}
          />
        ))}
      </BalanceGrid>
    </>
  )
}
