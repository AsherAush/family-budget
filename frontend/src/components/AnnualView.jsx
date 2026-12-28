import { PALETTE } from '../domain/constants.js'
import { MONTHS, fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'

function AnnualKpis({ annual }) {
  const net = annual.total_income - annual.total_expense - annual.total_saving
  return (
    <section className="kpis">
      <div className="kpi income"><span><Icon name="wallet" size={16} /> הכנסות השנה</span><strong>{fmt(annual.total_income)}</strong></div>
      <div className="kpi expense"><span><Icon name="shopping-cart" size={16} /> הוצאות השנה</span><strong>{fmt(annual.total_expense)}</strong></div>
      <div className="kpi saving"><span><Icon name="trending-up" size={16} /> השקעות וחסכונות</span><strong>{fmt(annual.total_saving)}</strong></div>
      <div className={'kpi balance' + (net < 0 ? ' negative' : '')}>
        <span><Icon name="scale" size={16} /> נטו שנתי</span><strong>{fmt(net)}</strong>
      </div>
    </section>
  )
}

function MonthlyBarChart({ months }) {
  const max = Math.max(1, ...months.map(x => Math.max(x.income, x.expense)))
  return (
    <section className="panel">
      <h2>הכנסות מול הוצאות לפי חודש</h2>
      <div className="bar-chart">
        {months.map((m, i) => (
          <div key={i} className="bar-col" title={`${MONTHS[i]}: הכנסות ${fmt(m.income)}, הוצאות ${fmt(m.expense)}`}>
            <div className="bars">
              <i className="bar income" style={{ height: (m.income / max * 100) + '%' }} />
              <i className="bar expense" style={{ height: (m.expense / max * 100) + '%' }} />
            </div>
            <span>{MONTHS[i]}</span>
          </div>
        ))}
      </div>
      <p className="chart-legend"><i className="dot" style={{ background: 'var(--green)' }} /> הכנסות
        <i className="dot" style={{ background: 'var(--red)', marginInlineStart: 16 }} /> הוצאות</p>
    </section>
  )
}

function AnnualTable({ annual }) {
  return (
    <section className="panel table-scroll">
      <h2>טבלת סיכום שנתי</h2>
      <table className="summary-table annual-table">
        <thead><tr><th>חודש</th><th>הכנסות</th><th>הוצאות</th><th>נטו</th><th>השקעות</th>
          <th>השקעות מצטבר</th><th>אחוז השקעה</th><th>נטו מצטבר</th></tr></thead>
        <tbody>
          {annual.months.map((m, i) => (
            <tr key={i}>
              <td>{MONTHS[i]}</td><td className="pos">{fmt(m.income)}</td>
              <td className="neg">{fmt(m.expense)}</td>
              <td className={m.net < 0 ? 'neg' : 'pos'}>{fmt(m.net)}</td>
              <td>{fmt(m.saving)}</td><td>{fmt(m.cumulative_saving)}</td>
              <td>{m.saving_rate}%</td>
              <td className={m.cumulative_net < 0 ? 'neg' : 'pos'}>{fmt(m.cumulative_net)}</td>
            </tr>
          ))}
          <tr className="total-row"><td>סך הכל</td><td>{fmt(annual.total_income)}</td>
            <td>{fmt(annual.total_expense)}</td>
            <td>{fmt(annual.total_income - annual.total_expense)}</td>
            <td>{fmt(annual.total_saving)}</td><td colSpan="3"></td></tr>
        </tbody>
      </table>
    </section>
  )
}

function AnnualCategoryTable({ byCategory }) {
  return (
    <section className="panel">
      <h2>הוצאות לפי קטגוריה, כל השנה</h2>
      <table className="summary-table">
        <thead><tr><th>קטגוריה</th><th>סכום</th><th>אחוז</th><th className="bar-cell"></th></tr></thead>
        <tbody>
          {(byCategory || []).map(([c, v, pct], i) => (
            <tr key={c}>
              <td><i className="dot" style={{ background: PALETTE[i % PALETTE.length] }} /><CategoryIcon category={c} size={16} /> {c}</td>
              <td>{fmt(v)}</td><td>{Number(pct).toFixed(1)}%</td>
              <td className="bar-cell"><div className="pct-bar">
                <i style={{ width: Math.min(pct, 100) + '%', background: PALETTE[i % PALETTE.length] }} /></div></td>
            </tr>
          ))}
          {!(byCategory || []).length && <tr><td colSpan="4" className="muted center">אין הוצאות בשנה זו עדיין</td></tr>}
        </tbody>
      </table>
    </section>
  )
}

export default function AnnualView({ year, onYearChange, annual }) {
  return (
    <>
      <div className="month-nav year-nav">
        <button onClick={() => onYearChange(year - 1)} title="שנה קודמת"><Icon name="chevron-left" /></button>
        <strong>סיכום שנתי {year}</strong>
        <input type="number" value={year} min="2000" max="2100"
               onChange={e => e.target.value && onYearChange(Number(e.target.value))} />
        <button onClick={() => onYearChange(year + 1)} title="שנה הבאה"><Icon name="chevron-right" /></button>
      </div>
      {!annual && <p className="muted center">טוען…</p>}
      {annual && <>
        <AnnualKpis annual={annual} />
        <MonthlyBarChart months={annual.months} />
        <AnnualTable annual={annual} />
        <AnnualCategoryTable byCategory={annual.by_category} />
      </>}
    </>
  )
}
