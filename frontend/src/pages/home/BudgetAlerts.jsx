import { useTheme } from 'styled-components'
import CategoryIcon from '../../components/icons/CategoryIcon.jsx'
import Icon from '../../components/icons/Icon.jsx'
import { Button } from '../../components/ui/Button.jsx'
import Panel from '../../components/ui/Panel.jsx'
import ProgressBar from '../../components/ui/ProgressBar.jsx'
import { fmt } from '../../utils/format.js'
import { Alert, AlertName, List, Percent, StatusLine, TrackWrap } from './BudgetAlerts.styles.js'

/**
 * "Within budgets? Anything need attention?" — always rendered (so the
 * page does not jump when budgets load), directly under the KPIs and
 * above the action/navigation blocks. States: loading, no budgets yet
 * (with a way to define one), all within limit, or the budgets at
 * >=75% of their limit, worst first, each opening the budgets page.
 */
export default function BudgetAlerts({ budgets, loading, onNavigate }) {
  const theme = useTheme()
  const list = budgets || []
  const alerts = list.filter(b => (b.percent || 0) >= 75)
    .sort((a, b) => b.percent - a.percent)
  const over = alerts.filter(b => b.percent >= 100).length
  const title = alerts.length ? 'דורש תשומת לב — תקציבים' : 'מצב התקציבים'
  return (
    <Panel
      title={title}
      icon="target"
      actions={(
        <Button $variant="ghost" onClick={() => onNavigate('budgets')}>
          לכל התקציבים <Icon name="chevron-left" size={16} />
        </Button>
      )}
    >
      {loading && !list.length ? (
        <StatusLine role="status" aria-busy="true">טוען תקציבים…</StatusLine>
      ) : !list.length ? (
        <StatusLine>
          עוד לא הוגדרו תקציבים חודשיים. תקציב לקטגוריה יראה כאן אם אתם בתוך הגבול.
        </StatusLine>
      ) : !alerts.length ? (
        <StatusLine>
          <Icon name="check" size={18} />
          כל {list.length} התקציבים בתוך הגבול החודש.
        </StatusLine>
      ) : (
        <>
          <StatusLine $alert>
            <Icon name="alert" size={18} />
            {over
              ? over + ' תקציבים חרגו מהגבול' +
                (alerts.length > over ? ', ועוד ' + (alerts.length - over) + ' מתקרבים אליו' : '')
              : alerts.length + ' תקציבים מתקרבים לגבול'}
          </StatusLine>
          <List>
            {alerts.map(b => (
              <li key={b.id}>
                <Alert
                  onClick={() => onNavigate('budgets')}
                  aria-label={'תקציב ' + b.category + ': ' + fmt(b.spent) +
                    ' מתוך ' + fmt(b.monthly_limit) + ', ' + Math.round(b.percent) + ' אחוז'}
                >
                  <AlertName>
                    <CategoryIcon category={b.category} />
                    {b.category}{b.subcategory ? ' · ' + b.subcategory : ''}
                    <small>{fmt(b.spent)} מתוך {fmt(b.monthly_limit)}</small>
                  </AlertName>
                  <TrackWrap>
                    <ProgressBar
                      percent={b.percent}
                      color={b.percent >= 100 ? theme.expense : theme.warning}
                      label={'ניצול תקציב ' + b.category}
                    />
                  </TrackWrap>
                  <Percent $over={b.percent >= 100}>{Math.round(b.percent)}%</Percent>
                </Alert>
              </li>
            ))}
          </List>
        </>
      )}
    </Panel>
  )
}
