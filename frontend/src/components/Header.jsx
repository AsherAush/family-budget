import { MONTH_PAGES } from '../domain/constants.js'
import { monthLabel, shiftMonth } from '../utils/format.js'
import AppNav from './AppNav.jsx'
import ThemePicker from './ThemePicker.jsx'

export default function Header({ page, onPageChange, month, onMonthChange, onLogout, theme, onThemeChange }) {
  return (
    <header className="topbar">
      <div className="topbar-row">
        <div className="brand"><span className="logo small">🏡</span><h1>התקציב שלנו</h1></div>
        {MONTH_PAGES.has(page) && (
          <div className="month-nav">
            <button onClick={() => onMonthChange(shiftMonth(month, -1))} title="חודש קודם">‹</button>
            <strong>{monthLabel(month)}</strong>
            <input type="month" value={month} onChange={e => e.target.value && onMonthChange(e.target.value)} />
            <button onClick={() => onMonthChange(shiftMonth(month, 1))} title="חודש הבא">›</button>
          </div>
        )}
        <div className="topbar-actions">
          <ThemePicker theme={theme} onThemeChange={onThemeChange} />
          <button className="ghost" onClick={onLogout}>יציאה</button>
        </div>
      </div>
      <AppNav page={page} onPageChange={onPageChange} />
    </header>
  )
}
