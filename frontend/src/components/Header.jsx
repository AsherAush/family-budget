import { TABS } from '../domain/constants.js'
import ThemePicker from './ThemePicker.jsx'
import { monthLabel, shiftMonth } from '../utils/format.js'

export default function Header({ tab, onTabChange, month, onMonthChange, onLogout, theme, onThemeChange }) {
  return (
    <header className="topbar">
      <div className="brand"><span className="logo small">🏡</span><h1>התקציב שלנו</h1></div>
      <nav className="tabs">
        {TABS.map(([key, label]) => (
          <button key={key} className={tab === key ? 'tab active' : 'tab'} onClick={() => onTabChange(key)}>{label}</button>
        ))}
      </nav>
      {tab === 'monthly' && <div className="month-nav">
        <button onClick={() => onMonthChange(shiftMonth(month, -1))} title="חודש קודם">‹</button>
        <strong>{monthLabel(month)}</strong>
        <input type="month" value={month} onChange={e => e.target.value && onMonthChange(e.target.value)} />
        <button onClick={() => onMonthChange(shiftMonth(month, 1))} title="חודש הבא">›</button>
      </div>}
      <ThemePicker theme={theme} onThemeChange={onThemeChange} />
      <button className="ghost" onClick={onLogout}>יציאה</button>
    </header>
  )
}
