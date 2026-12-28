import { useState } from 'react'
import { BALANCE_SECTIONS } from '../domain/constants.js'
import { fmt } from '../utils/format.js'
import Icon from './icons/Icon.jsx'

function NetWorthCard({ balance }) {
  const total = balance.total_assets + balance.total_liabilities
  const assetPct = total ? balance.total_assets / total * 100 : 50
  const liabilityPct = total ? balance.total_liabilities / total * 100 : 50
  return (
    <section className="net-worth">
      <span><Icon name="scale" size={16} /> שווי נקי</span>
      <strong className={balance.net_worth < 0 ? 'neg' : ''}>{fmt(balance.net_worth)}</strong>
      <small>נכסים {fmt(balance.total_assets)} − התחייבויות {fmt(balance.total_liabilities)}</small>
      <div className="ratio-bar">
        <i className="ratio-assets" style={{ width: assetPct + '%' }} />
        <i className="ratio-liab" style={{ width: liabilityPct + '%' }} />
      </div>
      <p className="chart-legend"><i className="dot" style={{ background: 'var(--green)' }} /> נכסים
        <i className="dot" style={{ background: 'var(--red)', marginInlineStart: 16 }} /> התחייבויות</p>
    </section>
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
    <div className={'panel balance-card ' + section.kind}>
      <h2><Icon name={section.kind === 'asset' ? 'piggy' : 'receipt'} /> {section.title}<span>{fmt(total)}</span></h2>
      <table className="summary-table">
        <tbody>
          {items.map(it => (
            <tr key={it.id}><td>{it.name}</td><td className="amt-cell">{fmt(it.amount)}</td>
              <td className="del-cell"><button className="del" title="מחיקה" onClick={() => remove(it.id)}><Icon name="x" size={16} /></button></td></tr>
          ))}
          {!items.length && <tr><td className="muted center" colSpan="3">עדיין ריק, הוסף למטה</td></tr>}
          <tr className="total-row"><td>סך הכל</td><td className="amt-cell">{fmt(total)}</td><td></td></tr>
        </tbody>
      </table>
      <div className="chips">
        {section.suggestions.filter(n => !items.some(it => it.name === n)).map(n => (
          <button key={n} type="button" className="chip" onClick={() => patch({ name: n })}>{n}</button>
        ))}
      </div>
      <form className="bal-form" onSubmit={e => { e.preventDefault(); submit() }}>
        <input placeholder="שם" value={form.name} required
               onChange={e => patch({ name: e.target.value })} />
        <input type="number" min="0" step="0.01" placeholder="סכום ₪" value={form.amount} required
               onChange={e => patch({ amount: e.target.value })} />
        <button className="primary"><Icon name="plus" size={16} /> הוסף</button>
      </form>
    </div>
  )
}

export default function BalanceView({ balance, onAdd, onDelete, onError }) {
  if (!balance) return <p className="muted center">טוען…</p>
  const dataByKind = {
    asset: { items: balance.assets, total: balance.total_assets },
    liability: { items: balance.liabilities, total: balance.total_liabilities },
  }
  return (
    <>
      <NetWorthCard balance={balance} />
      <section className="balance-grid">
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
      </section>
    </>
  )
}
