import AnnualView from '../components/AnnualView.jsx'
import { PageContext, PageStack } from '../components/ui/layout.js'

/** Annual summary; the year is picked in the top bar (#annual/YYYY). */
export default function AnnualPage({ year, annual, loading, error, onRetry }) {
  return (
    <PageStack>
      <PageContext>סיכום שנת {year} · הכנסות, הוצאות וחיסכון</PageContext>
      <AnnualView annual={annual} loading={loading} error={error} onRetry={onRetry} />
    </PageStack>
  )
}
