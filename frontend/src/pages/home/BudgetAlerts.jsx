import { useTheme } from 'styled-components'
import CategoryIcon from '../../components/icons/CategoryIcon.jsx'
import Icon from '../../components/icons/Icon.jsx'
import ProgressBar from '../../components/ui/ProgressBar.jsx'
import { Panel, Title, List, Alert, TrackWrap, Percent } from './BudgetAlerts.styles.js'

export default function BudgetAlerts({ budgets, onNavigate }) {
  const theme = useTheme()
  const alerts = (budgets || []).filter(b => (b.percent || 0) >= 75)
    .sort((a, b) => b.percent - a.percent)
  if (!alerts.length) return null
  return (
    <Panel>
      <Title><Icon name="target" size={20} /> תקציבים שמתקרבים לגבול</Title>
      <List>
        {alerts.map(b => (
          <li key={b.id}>
            <Alert onClick={() => onNavigate('planning')}>
              <span><CategoryIcon category={b.category} /> {b.category}{b.subcategory ? ' · ' + b.subcategory : ''}</span>
              <TrackWrap>
                <ProgressBar percent={b.percent}
                             color={b.percent >= 100 ? theme.red : theme.amber} />
              </TrackWrap>
              <Percent $over={b.percent >= 100}>{Math.round(b.percent)}%</Percent>
            </Alert>
          </li>
        ))}
      </List>
    </Panel>
  )
}
