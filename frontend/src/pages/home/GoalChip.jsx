import { useTheme } from 'styled-components'
import Icon from '../../components/icons/Icon.jsx'
import ProgressBar from '../../components/ui/ProgressBar.jsx'
import { fmt } from '../../utils/format.js'
import { GoalIcon, Meta, Name, Panel, Percent, Row, Sub, TrackWrap } from './GoalChip.styles.js'

/** The goal closest to done (else the first completed one). */
function topGoal(goals) {
  const open = (goals || []).filter(g => g.remaining > 0)
  const pool = open.length ? open : goals || []
  return [...pool].sort((a, b) => b.percent - a.percent)[0] || null
}

/** Home doorway to the leading savings goal; hidden when there are none. */
export default function GoalChip({ goals, onNavigate }) {
  const theme = useTheme()
  const goal = topGoal(goals)
  if (!goal) return null
  const done = goal.remaining <= 0
  return (
    <Panel>
      <Row onClick={() => onNavigate('planning')}
        aria-label={'יעד החיסכון ' + goal.name + ', ' + goal.percent + ' אחוז'}>
        <GoalIcon><Icon name={done ? 'trophy' : 'piggy'} size={20} /></GoalIcon>
        <Meta>
          <Name>{goal.name}</Name>
          <Sub>{done ? 'היעד הושג' : 'נשאר עוד ' + fmt(goal.remaining) + ' מתוך ' + fmt(goal.target_amount)}</Sub>
        </Meta>
        <TrackWrap>
          <ProgressBar percent={goal.percent} color={done ? theme.green : theme.accent} />
        </TrackWrap>
        <Percent $done={done}>{goal.percent}%</Percent>
        <Icon name="chevron-left" size={18} />
      </Row>
    </Panel>
  )
}
