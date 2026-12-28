import { Fragment, useEffect, useMemo, useState } from 'react'

const FALLBACK_STRUCTURE = {
  income: {
    'משכורת': ['משכורת 1', 'משכורת 2', 'בונוס'],
    'הכנסות נוספות': ['הכנסה צדדית', 'קצבת ילדים', 'עזרה ממשפחה', 'הכנסות מנכסים', 'אחר'],
  },
  expense: {
    'דיור': ['שכירות / משכנתא', 'ארנונה', 'חשמל', 'מים', 'גז', 'ועד בית', 'תחזוקת בית'],
    'תקשורת': ['סלולר', 'אינטרנט', 'טלוויזיה / מנויים'],
    'ביטוח ובריאות': ['קופת חולים', 'ביטוח בריאות', 'ביטוח חיים', 'תרופות', 'רופא שיניים', 'טיפולים'],
    'רכב ותחבורה': ['דלק', 'מוסך ותיקונים', 'ביטוחי רכב', 'טסט ורישוי', 'חניה וכבישי אגרה', 'תחבורה ציבורית', 'מוניות'],
    'חינוך וילדים': ['גן / בית ספר', 'חוגים', 'ציוד לימודים', 'בייביסיטר', 'משחקים וצעצועים'],
    'לבוש וטיפוח': ['ביגוד', 'הנעלה', 'מספרה וקוסמטיקה'],
    'סופר, מזון ופארם': ['סופרמרקט', 'ירקות ופירות', 'בשר ודגים', 'מאפייה', 'פארם וטואלטיקה', 'מוצרי ניקיון'],
    'פנאי ובילויים': ['מסעדות ואוכל בחוץ', 'טיולים ונופש', 'אירועים ושמחות', 'מתנות', 'ספרים ומשחקים'],
    'מימון ובנקים': ['עמלות בנק', 'ריבית והלוואות', 'כרטיסי אשראי'],
    'תרומות': ['צדקה', 'מעשרות', 'תרומות אחרות'],
    'אחרות / חריגות': ['אחר', 'חריג'],
  },
  saving: {
    'חיסכון והשקעות': ['חשבון מסחר', 'קופת גמל להשקעה', 'קרן השתלמות', 'פוליסת חיסכון', 'קרן כספית', 'חיסכון לילדים', 'השקעה אחרת'],
  },
}
const TYPE_META = {
  income: { label: 'הכנסות', icon: '💰', color: '#34d399' },
  expense: { label: 'הוצאות', icon: '🛒', color: '#fb7185' },
  saving: { label: 'חיסכון והשקעות', icon: '📈', color: '#38bdf8' },
}
const CAT_ICONS = {
  'משכורת': '💼', 'הכנסות נוספות': '➕', 'דיור': '🏠', 'תקשורת': '📱',
  'ביטוח ובריאות': '🩺', 'רכב ותחבורה': '🚗', 'חינוך וילדים': '🎒',
  'לבוש וטיפוח': '👕', 'סופר, מזון ופארם': '🛒', 'פנאי ובילויים': '🎉',
  'מימון ובנקים': '🏦', 'תרומות': '🤲', 'אחרות / חריגות': '📦',
  'חיסכון והשקעות': '📈',
}
const PALETTE = ['#818cf8', '#f472b6', '#fbbf24', '#34d399', '#38bdf8', '#fb7185',
  '#a78bfa', '#4ade80', '#f97316', '#22d3ee', '#e879f9', '#94a3b8']
const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']
const fmt = n => '₪' + Math.round(n || 0).toLocaleString('he-IL')
const today = () => new Date().toISOString().slice(0, 10)
const thisMonth = () => today().slice(0, 7)
const shiftMonth = (m, d) => {
  const [y, mo] = m.split('-').map(Number)
  const dt = new Date(y, mo - 1 + d, 1)
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0')
}
const monthLabel = m => { const [y, mo] = m.split('-').map(Number); return MONTHS[mo - 1] + ' ' + y }

function Donut({ data, total }) {
  const R = 70, C = 2 * Math.PI * R
  let acc = 0
  const segs = data.map(([cat, v], i) => {
    const frac = total ? v / total : 0
    const seg = { cat, v, color: PALETTE[i % PALETTE.length], dash: frac * C, offset: -acc * C, pct: frac * 100 }
    acc += frac
    return seg
  })
  return (
    <div className="donut-wrap">
      <svg viewBox="0 0 180 180" className="donut">
        <circle cx="90" cy="90" r={R} className="donut-bg" />
        {segs.map(s => (
          <circle key={s.cat} cx="90" cy="90" r={R} fill="none" stroke={s.color} strokeWidth="26"
            strokeDasharray={`${Math.max(s.dash - 2, 0)} ${C - s.dash + 2}`}
            strokeDashoffset={s.offset} transform="rotate(-90 90 90)" className="donut-seg">
            <title>{s.cat}: {fmt(s.v)} ({s.pct.toFixed(1)}%)</title>
          </circle>
        ))}
        <text x="90" y="86" textAnchor="middle" className="donut-total">{fmt(total)}</text>
        <text x="90" y="106" textAnchor="middle" className="donut-sub">סך הוצאות</text>
      </svg>
      <ul className="legend">
        {segs.map(s => (
          <li key={s.cat}><i style={{ background: s.color }} /><span>{s.cat}</span>
            <b>{fmt(s.v)}</b><em>{s.pct.toFixed(1)}%</em></li>
        ))}
        {!segs.length && <li className="muted">אין הוצאות החודש עדיין</li>}
      </ul>
    </div>
  )
}

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '')
  const [email, setEmail] = useState(''); const [password, setPassword] = useState('')
  const [err, setErr] = useState(''); const [month, setMonth] = useState(thisMonth())
  const [txs, setTxs] = useState([]); const [summary, setSummary] = useState(null)
  const [structure, setStructure] = useState(FALLBACK_STRUCTURE)
  const [openKey, setOpenKey] = useState('')
  const [inline, setInline] = useState({ amount: '', note: '', date: today() })
  const [customSubs, setCustomSubs] = useState({})
  const [newSub, setNewSub] = useState({})
  const [uploadMsg, setUploadMsg] = useState(''); const [busy, setBusy] = useState('')
  const [tab, setTab] = useState('monthly')
  const [year, setYear] = useState(new Date().getFullYear())
  const [annual, setAnnual] = useState(null)
  const [balance, setBalance] = useState(null)
  const [balForm, setBalForm] = useState({ asset: { name: '', amount: '' }, liability: { name: '', amount: '' } })

  const api = async (path, opts = {}) => {
    const r = await fetch('/api' + path, { ...opts, headers: { ...(opts.headers || {}), Authorization: 'Bearer ' + token } })
    if (r.status === 401) { setToken(''); localStorage.removeItem('token') }
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).detail || 'שגיאה')
    return r.json()
  }
  const load = async () => {
    if (!token) return
    const [t, s] = await Promise.all([api('/transactions?month=' + month), api('/summary/' + month)])
    setTxs(t); setSummary(s)
  }
  useEffect(() => { load().catch(e => setErr(e.message)) }, [token, month])
  useEffect(() => {
    if (!token || tab !== 'annual') return
    api('/annual/' + year).then(setAnnual).catch(e => setErr(e.message))
  }, [token, tab, year])
  useEffect(() => {
    if (!token || tab !== 'balance') return
    api('/balance').then(setBalance).catch(e => setErr(e.message))
  }, [token, tab])
  useEffect(() => {
    if (!token) return
    api('/structure').then(st => { if (st && st.expense) setStructure(st) }).catch(() => {})
  }, [token])

  const auth = async mode => {
    setErr('')
    try {
      let r
      if (mode === 'register') {
        r = await fetch('/api/auth/register', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
      } else {
        r = await fetch('/api/auth/login', {
          method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({ username: email, password }),
        })
      }
      const data = await r.json().catch(() => ({ detail: 'שגיאת שרת, נסה שוב' }))
      if (!r.ok) throw new Error(data.detail || 'שגיאה')
      localStorage.setItem('token', data.access_token); setToken(data.access_token)
    } catch (e) { setErr(e.message) }
  }

  const subTotals = useMemo(() => {
    const map = {}
    ;(summary?.by_subcategory || []).forEach(([cat, sub, amt]) => { map[cat + '|' + (sub || '')] = amt })
    return map
  }, [summary])
  const catTotals = useMemo(() => {
    const map = {}
    ;(summary?.by_category || []).forEach(([cat, amt]) => { map[cat] = amt })
    // income/saving category totals from transactions if summary only lists expenses
    txs.forEach(t => { if (t.type !== 'expense') map[t.category] = (map[t.category] || 0) + t.amount })
    return map
  }, [summary, txs])

  if (!token) return (
    <div className="login-screen">
      <div className="login-card">
        <div className="logo">🏡</div>
        <h1>התקציב שלנו</h1>
        <p className="muted">ניהול תקציב משפחתי חכם, חודש אחרי חודש</p>
        <form onSubmit={e => { e.preventDefault(); auth('login') }}>
          <input type="email" placeholder="אימייל" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="סיסמה, לפחות 8 תווים" value={password} onChange={e => setPassword(e.target.value)} required />
          <button className="primary big">כניסה</button>
          <button type="button" className="ghost" onClick={() => auth('register')}>משתמש חדש? הרשמה</button>
        </form>
        {err && <p className="err">{err}</p>}
      </div>
    </div>)

  const addInline = async (type, category, subcategory) => {
    if (!inline.amount) return
    setBusy('add')
    try {
      await api('/transactions', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, category, subcategory, amount: Number(inline.amount), note: inline.note, date: inline.date }),
      })
      setInline({ amount: '', note: '', date: today() }); setOpenKey('')
      await load()
    } catch (e) { setErr(e.message) } finally { setBusy('') }
  }

  const upload = async (path, file, label) => {
    setBusy(label); setUploadMsg('מעלה ומעבד את ' + file.name + ' …')
    try {
      const fd = new FormData(); fd.append('file', file)
      const res = await api(path, { method: 'POST', body: fd })
      if (res.status === 'created') setUploadMsg('✅ נוספה תנועה: ' + res.transaction.category + ' ' + fmt(res.transaction.amount))
      else if (res.message) setUploadMsg('ℹ️ ' + res.message)
      else if (res.created !== undefined) setUploadMsg(`✅ נוצרו ${res.created} תנועות, דולגו ${res.skipped}`)
      else setUploadMsg('שגיאה: ' + (res.detail || JSON.stringify(res)))
      await load()
    } catch (e) { setUploadMsg('❌ ' + e.message) } finally { setBusy('') }
  }

  const addBalance = async kind => {
    const f = balForm[kind]
    if (!f.name.trim() || !f.amount) return
    try {
      await api('/balance', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, name: f.name.trim(), amount: Number(f.amount) }) })
      setBalForm({ ...balForm, [kind]: { name: '', amount: '' } })
      setBalance(await api('/balance'))
    } catch (e) { setErr(e.message) }
  }
  const delBalance = async id => {
    try { await api('/balance/' + id, { method: 'DELETE' }); setBalance(await api('/balance')) }
    catch (e) { setErr(e.message) }
  }

  const renderCategory = (type, category, subs, colorIdx) => {
    const color = PALETTE[colorIdx % PALETTE.length]
    const extra = customSubs[type + '|' + category] || []
    const allSubs = [...subs, ...extra.filter(s => !subs.includes(s))]
    // subcategories that appear in data but not in structure
    Object.keys(subTotals).forEach(k => {
      const [c, s] = k.split('|')
      if (c === category && s && !allSubs.includes(s)) allSubs.push(s)
    })
    const total = catTotals[category] || 0
    return (
      <section key={type + category} className="cat-card" style={{ '--cat': color }}>
        <header>
          <span className="cat-icon">{CAT_ICONS[category] || '📌'}</span>
          <h3>{category}</h3>
          <strong className={total ? '' : 'muted'}>{fmt(total)}</strong>
        </header>
        <table>
          <tbody>
            {allSubs.map(sub => {
              const amt = subTotals[category + '|' + sub] || 0
              const key = type + '|' + category + '|' + sub
              const open = openKey === key
              return (
                <Fragment key={sub}>
                  <tr className={'sub-row' + (open ? ' open' : '')}
                      onClick={() => { setOpenKey(open ? '' : key); setInline({ amount: '', note: '', date: today() }) }}
                      title="לחץ להוספת תנועה">
                    <td>{sub}</td>
                    <td className={'amt' + (amt ? '' : ' zero')}>{amt ? fmt(amt) : '—'}</td>
                    <td className="plus">{open ? '✕' : '+'}</td>
                  </tr>
                  {open && (
                    <tr key={sub + '-form'} className="inline-row"><td colSpan="3">
                      <form onSubmit={e => { e.preventDefault(); addInline(type, category, sub) }}>
                        <input type="number" min="0" step="0.01" placeholder="סכום ₪" autoFocus
                               value={inline.amount} onChange={e => setInline({ ...inline, amount: e.target.value })} required />
                        <input placeholder="הערה (איזו חנות?)" value={inline.note}
                               onChange={e => setInline({ ...inline, note: e.target.value })} />
                        <input type="date" value={inline.date} onChange={e => setInline({ ...inline, date: e.target.value })} required />
                        <button className="primary" disabled={busy === 'add'}>הוסף</button>
                      </form>
                    </td></tr>
                  )}
                </Fragment>
              )
            })}
          </tbody>
        </table>
        <footer>
          <input placeholder="+ תת־קטגוריה חדשה" value={newSub[type + '|' + category] || ''}
                 onChange={e => setNewSub({ ...newSub, [type + '|' + category]: e.target.value })}
                 onKeyDown={e => {
                   if (e.key !== 'Enter') return
                   const v = (newSub[type + '|' + category] || '').trim(); if (!v) return
                   setCustomSubs({ ...customSubs, [type + '|' + category]: [...extra, v] })
                   setNewSub({ ...newSub, [type + '|' + category]: '' })
                   setOpenKey(type + '|' + category + '|' + v)
                 }} />
        </footer>
      </section>
    )
  }

  let colorIdx = 0
  return (<>
    <header className="topbar">
      <div className="brand"><span className="logo small">🏡</span><h1>התקציב שלנו</h1></div>
      <nav className="tabs">
        {[['monthly', '📅 חודשי'], ['annual', '📊 סיכום שנתי'], ['balance', '⚖️ המאזן שלי']].map(([k, label]) => (
          <button key={k} className={tab === k ? 'tab active' : 'tab'} onClick={() => setTab(k)}>{label}</button>
        ))}
      </nav>
      {tab === 'monthly' && <div className="month-nav">
        <button onClick={() => setMonth(shiftMonth(month, -1))} title="חודש קודם">‹</button>
        <strong>{monthLabel(month)}</strong>
        <input type="month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} />
        <button onClick={() => setMonth(shiftMonth(month, 1))} title="חודש הבא">›</button>
      </div>}
      <button className="ghost" onClick={() => { localStorage.removeItem('token'); setToken('') }}>יציאה</button>
    </header>

    <main>
      {err && <p className="err banner">{err}</p>}
      {tab === 'monthly' && <>
      {summary && (
        <section className="kpis">
          <div className="kpi income"><span>💰 הכנסות</span><strong>{fmt(summary.income)}</strong></div>
          <div className="kpi expense"><span>🛒 הוצאות</span><strong>{fmt(summary.expense)}</strong></div>
          <div className="kpi saving"><span>📈 חיסכון והשקעות</span><strong>{fmt(summary.saving)}</strong></div>
          <div className={'kpi balance' + (summary.balance < 0 ? ' negative' : '')}>
            <span>⚖️ מאזן</span><strong>{fmt(summary.balance)}</strong>
          </div>
          <div className="kpi rate"><span>🎯 אחוז חיסכון</span><strong>{summary.saving_rate}%</strong>
            <div className="rate-bar"><i style={{ width: Math.min(Math.max(summary.saving_rate, 0), 100) + '%' }} /></div>
          </div>
        </section>
      )}

      {summary && (
        <section className="overview">
          <div className="panel">
            <h2>התפלגות הוצאות</h2>
            <Donut data={summary.by_category || []} total={summary.expense} />
          </div>
          <div className="panel">
            <h2>סיכום הוצאות חודשי</h2>
            <table className="summary-table">
              <thead><tr><th>קטגוריה</th><th>סכום</th><th>אחוז</th></tr></thead>
              <tbody>
                {(summary.by_category || []).map(([c, v], i) => (
                  <tr key={c}>
                    <td><i className="dot" style={{ background: PALETTE[i % PALETTE.length] }} />{CAT_ICONS[c] || ''} {c}</td>
                    <td>{fmt(v)}</td>
                    <td>{summary.expense ? (v / summary.expense * 100).toFixed(1) : 0}%</td>
                  </tr>
                ))}
                <tr className="total-row"><td>סך הכל</td><td>{fmt(summary.expense)}</td><td>100%</td></tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="panel upload-panel">
        <h2>ייבוא אוטומטי 📥</h2>
        <div className="upload-grid">
          <label className={'upload-box' + (busy === 'bank' ? ' busy' : '')}>
            <span className="upload-icon">🏦</span>
            <strong>דף פירוט בנק / כרטיס אשראי</strong>
            <small>PDF, CSV או Excel — המערכת מקטלגת לבד</small>
            <input type="file" hidden onChange={e => { e.target.files[0] && upload('/import/bank-csv', e.target.files[0], 'bank'); e.target.value = '' }} />
          </label>
          <label className={'upload-box' + (busy === 'invoice' ? ' busy' : '')}>
            <span className="upload-icon">🧾</span>
            <strong>חשבונית</strong>
            <small>תמונה או PDF — נקראת ומקוטלגת לבד</small>
            <input type="file" hidden onChange={e => { e.target.files[0] && upload('/import/invoice', e.target.files[0], 'invoice'); e.target.value = '' }} />
          </label>
        </div>
        {uploadMsg && <p className="upload-msg">{uploadMsg}</p>}
      </section>

      {['income', 'expense', 'saving'].map(type => (
        <section key={type} className="type-section">
          <h2 className="type-title" style={{ '--cat': TYPE_META[type].color }}>
            {TYPE_META[type].icon} {TYPE_META[type].label}
            {summary && <span>{fmt(summary[type === 'income' ? 'income' : type === 'expense' ? 'expense' : 'saving'])}</span>}
          </h2>
          <div className="cat-grid">
            {Object.entries(structure[type] || {}).map(([cat, subs]) => renderCategory(type, cat, subs, colorIdx++))}
          </div>
        </section>
      ))}

      <section className="panel">
        <h2>תנועות החודש</h2>
        <table className="tx-table">
          <thead><tr><th>תאריך</th><th>קטגוריה</th><th>הערה</th><th>סכום</th><th></th></tr></thead>
          <tbody>
            {txs.map(t => (
              <tr key={t.id}>
                <td className="muted">{t.date}</td>
                <td>{CAT_ICONS[t.category] || ''} {t.category}{t.subcategory ? ' · ' + t.subcategory : ''}</td>
                <td className="muted">{t.note || ''}</td>
                <td className={'amt ' + t.type}>{t.type === 'expense' ? '−' : '+'}{fmt(t.amount)}</td>
                <td><button className="del" title="מחיקה"
                      onClick={async () => { await api('/transactions/' + t.id, { method: 'DELETE' }); load() }}>✕</button></td>
              </tr>
            ))}
            {!txs.length && <tr><td colSpan="5" className="muted center">אין תנועות החודש. לחץ על תת־קטגוריה למעלה כדי להוסיף, או העלה דף פירוט בנק.</td></tr>}
          </tbody>
        </table>
      </section>
      </>}

      {tab === 'annual' && (
        <>
          <div className="month-nav year-nav">
            <button onClick={() => setYear(year - 1)} title="שנה קודמת">‹</button>
            <strong>סיכום שנתי {year}</strong>
            <input type="number" value={year} min="2000" max="2100"
                   onChange={e => e.target.value && setYear(Number(e.target.value))} />
            <button onClick={() => setYear(year + 1)} title="שנה הבאה">›</button>
          </div>
          {!annual && <p className="muted center">טוען…</p>}
          {annual && <>
            <section className="kpis">
              <div className="kpi income"><span>💰 הכנסות השנה</span><strong>{fmt(annual.total_income)}</strong></div>
              <div className="kpi expense"><span>🛒 הוצאות השנה</span><strong>{fmt(annual.total_expense)}</strong></div>
              <div className="kpi saving"><span>📈 השקעות וחסכונות</span><strong>{fmt(annual.total_saving)}</strong></div>
              <div className={'kpi balance' + (annual.total_income - annual.total_expense - annual.total_saving < 0 ? ' negative' : '')}>
                <span>⚖️ נטו שנתי</span><strong>{fmt(annual.total_income - annual.total_expense - annual.total_saving)}</strong>
              </div>
            </section>
            <section className="panel">
              <h2>הכנסות מול הוצאות לפי חודש</h2>
              <div className="bar-chart">
                {annual.months.map((m, i) => {
                  const max = Math.max(1, ...annual.months.map(x => Math.max(x.income, x.expense)))
                  return (
                    <div key={i} className="bar-col" title={`${MONTHS[i]}: הכנסות ${fmt(m.income)}, הוצאות ${fmt(m.expense)}`}>
                      <div className="bars">
                        <i className="bar income" style={{ height: (m.income / max * 100) + '%' }} />
                        <i className="bar expense" style={{ height: (m.expense / max * 100) + '%' }} />
                      </div>
                      <span>{MONTHS[i]}</span>
                    </div>
                  )
                })}
              </div>
              <p className="chart-legend"><i className="dot" style={{ background: 'var(--green)' }} /> הכנסות
                <i className="dot" style={{ background: 'var(--red)', marginInlineStart: 16 }} /> הוצאות</p>
            </section>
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
            <section className="panel">
              <h2>הוצאות לפי קטגוריה, כל השנה</h2>
              <table className="summary-table">
                <thead><tr><th>קטגוריה</th><th>סכום</th><th>אחוז</th><th className="bar-cell"></th></tr></thead>
                <tbody>
                  {(annual.by_category || []).map(([c, v, pct], i) => (
                    <tr key={c}>
                      <td><i className="dot" style={{ background: PALETTE[i % PALETTE.length] }} />{CAT_ICONS[c] || ''} {c}</td>
                      <td>{fmt(v)}</td><td>{Number(pct).toFixed(1)}%</td>
                      <td className="bar-cell"><div className="pct-bar">
                        <i style={{ width: Math.min(pct, 100) + '%', background: PALETTE[i % PALETTE.length] }} /></div></td>
                    </tr>
                  ))}
                  {!(annual.by_category || []).length && <tr><td colSpan="4" className="muted center">אין הוצאות בשנה זו עדיין</td></tr>}
                </tbody>
              </table>
            </section>
          </>}
        </>
      )}

      {tab === 'balance' && (
        <>
          {!balance && <p className="muted center">טוען…</p>}
          {balance && <>
            <section className="net-worth">
              <span>⚖️ שווי נקי</span>
              <strong className={balance.net_worth < 0 ? 'neg' : ''}>{fmt(balance.net_worth)}</strong>
              <small>נכסים {fmt(balance.total_assets)} − התחייבויות {fmt(balance.total_liabilities)}</small>
              <div className="ratio-bar">
                <i className="ratio-assets" style={{ width: (balance.total_assets + balance.total_liabilities
                    ? balance.total_assets / (balance.total_assets + balance.total_liabilities) * 100 : 50) + '%' }} />
                <i className="ratio-liab" style={{ width: (balance.total_assets + balance.total_liabilities
                    ? balance.total_liabilities / (balance.total_assets + balance.total_liabilities) * 100 : 50) + '%' }} />
              </div>
              <p className="chart-legend"><i className="dot" style={{ background: 'var(--green)' }} /> נכסים
                <i className="dot" style={{ background: 'var(--red)', marginInlineStart: 16 }} /> התחייבויות</p>
            </section>
            <section className="balance-grid">
              {[
                ['asset', 'נכסים 💎', balance.assets, balance.total_assets,
                 ['סכום בעו"ש', 'קרן חירום', 'בית מגורים', 'רכב', 'קרן השתלמות', 'קרן פנסיה', 'קופת גמל להשקעה', 'תיק השקעות']],
                ['liability', 'התחייבויות 🧾', balance.liabilities, balance.total_liabilities,
                 ['משכנתא', 'הלוואה רכב', 'חוב לחברת אשראי', 'הלוואה מהבנק', 'חוב למשפחה']],
              ].map(([kind, title, items, total, suggestions]) => (
                <div key={kind} className={'panel balance-card ' + kind}>
                  <h2>{title}<span>{fmt(total)}</span></h2>
                  <table className="summary-table">
                    <tbody>
                      {items.map(it => (
                        <tr key={it.id}><td>{it.name}</td><td className="amt-cell">{fmt(it.amount)}</td>
                          <td className="del-cell"><button className="del" title="מחיקה" onClick={() => delBalance(it.id)}>✕</button></td></tr>
                      ))}
                      {!items.length && <tr><td className="muted center" colSpan="3">עדיין ריק, הוסף למטה</td></tr>}
                      <tr className="total-row"><td>סך הכל</td><td className="amt-cell">{fmt(total)}</td><td></td></tr>
                    </tbody>
                  </table>
                  <div className="chips">
                    {suggestions.filter(n => !items.some(it => it.name === n)).map(n => (
                      <button key={n} type="button" className="chip"
                        onClick={() => setBalForm({ ...balForm, [kind]: { ...balForm[kind], name: n } })}>{n}</button>
                    ))}
                  </div>
                  <form className="bal-form" onSubmit={e => { e.preventDefault(); addBalance(kind) }}>
                    <input placeholder="שם" value={balForm[kind].name} required
                           onChange={e => setBalForm({ ...balForm, [kind]: { ...balForm[kind], name: e.target.value } })} />
                    <input type="number" min="0" step="0.01" placeholder="סכום ₪" value={balForm[kind].amount} required
                           onChange={e => setBalForm({ ...balForm, [kind]: { ...balForm[kind], amount: e.target.value } })} />
                    <button className="primary">הוסף</button>
                  </form>
                </div>
              ))}
            </section>
          </>}
        </>
      )}
      <footer className="credit">נבנה באהבה למשפחה 💙 · פיתוח ועיצוב: Muse</footer>
    </main>
  </>)
}
