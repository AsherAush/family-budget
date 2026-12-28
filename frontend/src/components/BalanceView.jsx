import { useState } from 'react'
import { useTheme } from 'styled-components'
import { BALANCE_SECTIONS } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import { Chip } from './ui/Chip.jsx'
import {
  AmtCell, AmountInput, BalForm, BalanceCard, BalanceGrid, BalanceTitle,
  BalanceTotal, ChartLegend, DelCell, DeleteButton, EmptyCell, LegendDot,
  Loading, NameInput, NetWorth, NetWorthLabel, NetWorthSub, NetWorthValue,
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
  const patch = fields => setForm({ ...form, ...fields })

  const submit = async () => {
    if (!form.name.trim() || !form.amount) return
    try {
      await onAdd({ kind: section.kind, name: form.name.trim(), amount: Number(form.amount) })
      setForm({ name: '', amount: '' })
    } catch (e) {
      onError(e.message)
    }
  }

  const remove = async id => {
    try { await onDelete(id) } catch (e) { onError(e.message) }
  }

  return (
    <BalanceCard>
      <BalanceTitle><span><Icon name={section.kind === 'asset' ? 'piggy' : 'receipt'} /> {section.title}</span><BalanceTotal $kind={section.kind}>{fmt(total)}</BalanceTotal></BalanceTitle>
      <SummaryTable>
        <tbody>
          {items.map(it => (
            <tr key={it.id}><td>{it.name}</td><AmtCell>{fmt(it.amount)}</AmtCell>
              <DelCell><DeleteButton title="מחיקה" aria-label={'מחיקת ' + it.name} onClick={() => remove(it.id)}><Icon name="x" size={16} /></DeleteButton></DelCell></tr>
          ))}
          {!items.length && <tr><EmptyCell colSpan="3">עדיין ריק, הוסף למטה</EmptyCell></tr>}
          <TotalRow><td>סך הכל</td><AmtCell>{fmt(total)}</AmtCell><td></td></TotalRow>
        </tbody>
      </SummaryTable>
      <SuggestionRow>
        {section.suggestions.filter(n => !items.some(it => it.name === n)).map(n => (
          <Chip key={n} type="button" $dashed onClick={() => patch({ name: n })}>{n}</Chip>
        ))}
      </SuggestionRow>
      <BalForm onSubmit={e => { e.preventDefault(); submit() }}>
        <NameInput placeholder="שם" value={form.name} required
               onChange={e => patch({ name: e.target.value })} />
        <AmountInput type="number" min="0" step="0.01" placeholder="סכום ₪" value={form.amount} required
               onChange={e => patch({ amount: e.target.value })} />
        <Button $variant="primary"><Icon name="plus" size={16} /> הוסף</Button>
      </BalForm>
    </BalanceCard>
  )
}

export default function BalanceView({ balance, onAdd, onDelete, onError }) {
  if (!balance) return <Loading>טוען…</Loading>
  const dataByKind = {
    asset: { items: balance.assets, total: balance.total_assets },
    liability: { items: balance.liabilities, total: balance.total_liabilities },
  }
  return (
    <>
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
