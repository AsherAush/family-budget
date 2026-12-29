import AnnualView from '../components/AnnualView.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'

/** Annual summary; the year is picked in the top bar (#annual/YYYY). */
export default function AnnualPage({ year, annual, loading, error, onRetry, onNavigate }) {
  return (
    <PageStack data-tour="page-annual">
      <PageContext>
        סיכום שנת {year} · נטו בכל מקום הוא אחרי חיסכון · לחיצה על חודש פותחת אותו בחודשי
      </PageContext>
      <AnnualView year={year} annual={annual} loading={loading}
        error={error} onRetry={onRetry} onNavigate={onNavigate} />
    </PageStack>
  )
}
