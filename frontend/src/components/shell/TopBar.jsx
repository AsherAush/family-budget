import { MONTH_PAGES, PAGE_META } from '../../domain/constants.js'
import Icon from '../icons/Icon.jsx'
import PeriodPicker from './PeriodPicker.jsx'
import {
  Bar, BarActions, MobileLogo, PageTitle, PeriodPlaceholder, TitleWrap,
} from './TopBar.styles.js'

/**
 * Minimal contextual top bar: the page's real h1, the one period
 * picker when the page has a period (month pages, annual in year
 * mode; hidden with reserved height on goals/balance/settings), and
 * a contextual-actions slot. No brand/theme/logout duplication —
 * those live in the sidebar (theme in Settings).
 */
export default function TopBar({
  page, month, onMonthChange, year, onYearChange, actions,
}) {
  return (
    <Bar>
      <TitleWrap>
        <MobileLogo aria-hidden="true"><Icon name="home" size={19} /></MobileLogo>
        <PageTitle id="page-title" tabIndex={-1}>
          {PAGE_META[page]?.label}
        </PageTitle>
      </TitleWrap>
      <BarActions>
        {actions}
        {MONTH_PAGES.has(page) ? (
          <PeriodPicker mode="month" value={month} onChange={onMonthChange} />
        ) : page === 'annual' ? (
          <PeriodPicker mode="year" value={year} onChange={onYearChange} />
        ) : (
          <PeriodPlaceholder aria-hidden="true" />
        )}
      </BarActions>
    </Bar>
  )
}
