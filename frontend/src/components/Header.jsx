import { MONTH_PAGES } from '../domain/constants.js'
import { monthLabel, shiftMonth } from '../utils/format.js'
import AppNav from './AppNav.jsx'
import ThemePicker from './ThemePicker.jsx'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import {
  Topbar, TopbarRow, Brand, LogoSmall, MonthNav, MonthLabel,
  MonthButton, MonthInput, TopbarActions,
} from './Header.styles.js'

export default function Header({ page, onPageChange, month, onMonthChange, onLogout, theme, onThemeChange }) {
  return (
    <Topbar>
      <TopbarRow>
        <Brand><LogoSmall><Icon name="home" /></LogoSmall><h1>התקציב שלנו</h1></Brand>
        {MONTH_PAGES.has(page) && (
          <MonthNav>
            <MonthButton onClick={() => onMonthChange(shiftMonth(month, -1))} title="חודש קודם" aria-label="חודש קודם"><Icon name="chevron-right" /></MonthButton>
            <MonthLabel>{monthLabel(month)}</MonthLabel>
            <MonthInput type="month" value={month} aria-label="בחירת חודש" onChange={e => e.target.value && onMonthChange(e.target.value)} />
            <MonthButton onClick={() => onMonthChange(shiftMonth(month, 1))} title="חודש הבא" aria-label="חודש הבא"><Icon name="chevron-left" /></MonthButton>
          </MonthNav>
        )}
        <TopbarActions>
          <ThemePicker theme={theme} onThemeChange={onThemeChange} />
          <Button $variant="ghost" onClick={onLogout}><Icon name="log-out" size={16} /> יציאה</Button>
        </TopbarActions>
      </TopbarRow>
      <AppNav page={page} onPageChange={onPageChange} />
    </Topbar>
  )
}
