import { useMemo, useState } from 'react'
import DonutChart from '../components/DonutChart.jsx'
import { CAT_ICONS, TYPE_META } from '../domain/constants.js'
import { useCountUp } from '../hooks/useCountUp.js'
import { fmt, monthLabel, today } from '../utils/format.js'
import { PageSkeleton } from './MonthlyPage.jsx'

function greeting() {
  const h = new Date().getHours()
  if (h < 5) return 'לילה טוב 🌙'
  if (h < 12) return 'בוקר טוב ☀️'
  if (h < 17) return 'צהריים טובים 🌤️'
  if (h < 21) return 'ערב טוב 🌆'
  return 'לילה טוב 🌙'
}

const hebrewDate = () => new Intl.DateTimeFormat('he-IL', {
  weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
}).format(new Date())

function Animated({ value }) {
  return <>{fmt(useCountUp(value || 0))}</>
}

/** Fast expense entry from the home screen. */
function QuickExpense({ structure, onAdd, notify, onError, onClose }) {
  const cats = useMemo(() => Object.keys(structure.expense || {}), [structure])
  const [form, setForm] = useState({ category: '', subcategory: '', amount: '', note: '' })
  const [busy, setBusy] = useState(false)
  const category = form.category || cats[0] || ''
  const subs = structure.expense?.[category] || []
  const subcategory = form.subcategory || subs[0] || ''

  const submit = async e => {
    e.preventDefault()
    if (!form.amount || !category) return
    setBusy(true)
    try {
      await onAdd({ type: 'expense', category, subcategory, amount: Number(form.amount), note: form.note, date: today() })
      notify('נוספה הוצאה: ' + (subcategory || category) + ' ' + fmt(form.amount) + ' ✅')
      onClose()
    } catch (err) { onError(err.message) } finally { setBusy(false) }
  }

  return (
    <form className="quick-expense reveal" onSubmit={submit}>
      <select value={category} onChange={e => setForm({ ...form, category: e.target.value, subcategory: '' })}>
        {cats.map(c => <option key={c} value={c}>{CAT_ICONS[c] || '📌'} {c}</option>)}
      </select>
      <select value={subcategory} onChange={e => setForm({ ...form, subcategory: e.target.value })}>
        {subs.map(s => <option key={s} value={s}>{s}</option>)}
      </select>
      <input type="number" min="1" placeholder="סכום ₪" autoFocus required value={form.amount}
             onChange={e => setForm({ ...form, amount: e.target.value })} />
      <input placeholder="הערה (איזו חנות?)" value={form.note}
             onChange={e => setForm({ ...form, note: e.target.value })} />
      <button className="primary" disabled={busy}>הוסף</button>
      <button type="button" className="ghost" onClick={onClose}>ביטול</button>
    </form>
  )
}

/**
 * Home dashboard: greeting, balance hero, mini KPIs, donut, insight
 * chips, budget alerts, quick actions, recent transactions.
 * Everything is a doorway to its full page.
 */
export default function HomePage({
  summary, insights, budgets, transactions, structure, month, loading,
  onNavigate, onAddTransaction, onUpload, onGenerateRecurring, notify, onError,
}) {
  const [quickOpen, setQuickOpen] = useState(false)
  const [busy, setBusy] = useState('')

  const alerts = (budgets || []).filter(b => (b.percent || 0) >= 75)
    .sort((a, b) => b.percent - a.percent)
  const recent = [...(transactions || [])]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 5)

  const chips = []
  if (insights?.expense_change_pct !== null && insights?.expense_change_pct !== undefined) {
    const pct = insights.expense_change_pct
    chips.push({
      icon: pct > 0 ? '📈' : '📉',
      text: `הוצאות ${pct > 0 ? 'עלו' : 'ירדו'} ${Math.abs(pct).toFixed(0)}% מהחודש הקודם`,
      tone: pct > 0 ? 'bad' : 'good', page: 'insights',
    })
  }
  if (insights?.top_subcategories?.[0]) {
    const t = insights.top_subcategories[0]
    chips.push({ icon: '🏆', text: `הגדולה החודש: ${t.subcategory || t.category} · ${fmt(t.amount)}`, page: 'insights' })
  }
  if (insights?.daily_average_expense) {
    chips.push({ icon: '📅', text: `ממוצע ${fmt(insights.daily_average_expense)} ליום`, page: 'insights' })
  }
  if (summary) {
    chips.push({ icon: '🎯', text: `אחוז חיסכון ${summary.saving_rate}%`, page: 'insights' })
  }

  const uploadBank = async file => {
    setBusy('upload')
    try {
      const res = await onUpload('bank', file)
      notify(res.created !== undefined
        ? `נוצרו ${res.created} תנועות, דולגו ${res.skipped} 🏦`
        : (res.message || 'הקובץ עובד ✅'))
    } catch (e) { onError(e.message) } finally { setBusy('') }
  }

  const generate = async () => {
    setBusy('generate')
    try {
      const result = await onGenerateRecurring()
      notify(result.created ? `נוצרו ${result.created} תנועות קבועות 🔁` : 'הקבועות כבר נוצרו לחודש הזה', result.created ? 'success' : 'info')
    } catch (e) { onError(e.message) } finally { setBusy('') }
  }

  if (loading && !summary) return <PageSkeleton label="טוען את הבית…" />

  return (
    <div className="home">
      <div className="home-greeting reveal">
        <h2>{greeting()}</h2>
        <p className="muted">{hebrewDate()} · {monthLabel(month)}</p>
      </div>

      <button className="home-hero reveal" onClick={() => onNavigate('monthly')}>
        <span className="home-hero-label">⚖️ מאזן החודש</span>
        <strong className={summary?.balance < 0 ? 'neg' : ''}><Animated value={summary?.balance} /></strong>
        <span className="home-hero-sub">
          {summary?.balance >= 0 ? 'אתם בפלוס, כל הכבוד 🎉' : 'החודש במינוס, שווה להציץ בתובנות 👀'}
        </span>
      </button>

      <div className="home-minis">
        <button className="home-mini income reveal" onClick={() => onNavigate('monthly')}>
          <span>💰 הכנסות</span><strong><Animated value={summary?.income} /></strong>
        </button>
        <button className="home-mini expense reveal" onClick={() => onNavigate('monthly')}>
          <span>🛒 הוצאות</span><strong><Animated value={summary?.expense} /></strong>
        </button>
        <button className="home-mini saving reveal" onClick={() => onNavigate('monthly')}>
          <span>📈 חיסכון</span><strong><Animated value={summary?.saving} /></strong>
        </button>
      </div>

      <div className="home-actions reveal">
        <button className="home-action primary-action" onClick={() => setQuickOpen(!quickOpen)}>
          <span>➕</span> הוצאה מהירה
        </button>
        <label className={'home-action' + (busy === 'upload' ? ' busy' : '')}>
          <span>🏦</span> {busy === 'upload' ? 'מעלה…' : 'העלה דף בנק'}
          <input type="file" hidden onChange={e => { e.target.files[0] && uploadBank(e.target.files[0]); e.target.value = '' }} />
        </label>
        <button className="home-action" disabled={busy === 'generate'} onClick={generate}>
          <span>🔁</span> {busy === 'generate' ? 'יוצר…' : 'צור קבועות'}
        </button>
        <button className="home-action" onClick={() => onNavigate('insights')}>
          <span>✨</span> תובנות
        </button>
      </div>
      {quickOpen && (
        <QuickExpense structure={structure} onAdd={onAddTransaction} notify={notify}
                      onError={onError} onClose={() => setQuickOpen(false)} />
      )}

      {chips.length > 0 && (
        <div className="home-chips reveal">
          {chips.slice(0, 3).map((chip, i) => (
            <button key={i} className={'home-chip ' + (chip.tone || '')} onClick={() => onNavigate(chip.page)}>
              {chip.icon} {chip.text}
            </button>
          ))}
        </div>
      )}

      {alerts.length > 0 && (
        <section className="panel home-alerts reveal">
          <h3>🎯 תקציבים שמתקרבים לגבול</h3>
          <ul>
            {alerts.map(b => (
              <li key={b.id}>
                <button className="home-alert" onClick={() => onNavigate('planning')}>
                  <span>{CAT_ICONS[b.category] || '📌'} {b.category}{b.subcategory ? ' · ' + b.subcategory : ''}</span>
                  <span className="budget-track grow">
                    <i style={{ width: Math.min(b.percent, 100) + '%' }}
                       className={b.percent >= 100 ? 'over-fill' : 'warn-fill'} />
                  </span>
                  <strong className={b.percent >= 100 ? 'neg' : ''}>{Math.round(b.percent)}%</strong>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="home-grid">
        <section className="panel reveal home-donut">
          <div className="panel-head">
            <h2>🍩 לאן הולך הכסף?</h2>
            <button className="ghost" onClick={() => onNavigate('monthly')}>לפירוט ←</button>
          </div>
          {summary?.expense > 0
            ? <DonutChart data={(summary.by_category || []).slice(0, 5)} total={summary.expense} />
            : <p className="empty-state">🍩 עדיין אין הוצאות החודש.<br />הוסף הוצאה מהירה למעלה, ונתחיל.</p>}
        </section>

        <section className="panel reveal home-recent">
          <div className="panel-head">
            <h2>🧾 תנועות אחרונות</h2>
            <button className="ghost" onClick={() => onNavigate('monthly')}>לכולן ←</button>
          </div>
          {recent.length ? (
            <ul className="recent-list">
              {recent.map(t => (
                <li key={t.id}>
                  <button className="recent-item" onClick={() => onNavigate('monthly')}>
                    <span className="recent-icon">{CAT_ICONS[t.category] || TYPE_META[t.type]?.icon}</span>
                    <span className="recent-name">
                      {t.note || t.subcategory || t.category}
                      <small className="muted">{t.category} · {t.date}</small>
                    </span>
                    <strong className={'amt ' + t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</strong>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty-state">🌱 אין עדיין תנועות החודש.<br />העלה דף בנק או הוסף הוצאה מהירה.</p>
          )}
        </section>
      </div>
    </div>
  )
}
