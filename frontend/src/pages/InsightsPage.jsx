import BudgetsOverview from '../components/BudgetsOverview.jsx'
import InsightsPanel from '../components/InsightsPanel.jsx'
import { PageSkeleton } from './MonthlyPage.jsx'
import Icon from '../components/icons/Icon.jsx'
import { Button } from '../components/ui/Button.jsx'
import { PageStack } from '../components/ui/layout.js'
import { EmptyState } from '../components/ui/text.js'
import { Panel, Center } from './InsightsPage.styles.js'

/** Insights page: smart insights + budgets overview. */
export default function InsightsPage({ insights, summary, budgets, loading, onNavigate }) {
  if (loading && !insights) return <PageSkeleton label="מחשב תובנות…" />
  return (
    <PageStack>
      <InsightsPanel insights={insights} summary={summary} />
      {!insights && (
        <Panel>
          <EmptyState as="p"><Icon name="sparkles" /> עדיין אין מספיק נתונים לתובנות החודש.<br />
            הוסף כמה תנועות או העלה דף בנק, והתובנות יופיעו כאן.</EmptyState>
          <Center>
            <Button $variant="primary" onClick={() => onNavigate('monthly')}><Icon name="calendar" size={16} /> לעמוד החודשי</Button>
          </Center>
        </Panel>
      )}
      {budgets?.length > 0 && (
        <Panel>
          <BudgetsOverview budgets={budgets} />
          <Center $mt={14}>
            <Button $variant="ghost" onClick={() => onNavigate('planning')}><Icon name="repeat" size={16} /> לניהול תקציבים וקבועות</Button>
          </Center>
        </Panel>
      )}
    </PageStack>
  )
}
