import { useTheme } from 'styled-components'
import Icon from '../../components/icons/Icon.jsx'
import { Button } from '../../components/ui/Button.jsx'
import Panel from '../../components/ui/Panel.jsx'
import ProgressBar from '../../components/ui/ProgressBar.jsx'
import { fmt } from '../../utils/format.js'
import { GoalIcon, Meta, Name, Percent, Row, StatusLine, Sub, TrackWrap } from './GoalChip.styles.js'

/** The goal closest to done (else the first completed one). */
function topGoal(goals) {
  const open = (goals || []).filter(g => g.remaining > 0)
  const pool = open.length ? open : goals || []
  return [...pool].sort((a, b) => b.percent - a.percent)[0] || null
}

/**
 * Leading savings goal, always rendered so the layout does not jump
 * when goals load: loading line, an invitation to define a goal, or
 * the goal itself (the whole row opens the goals page).
 */
export default function GoalChip({ goals, loading, onNavigate }) {
  const theme = useTheme()
  const goal = topGoal(goals)
  if (!goal) {
    return (
      <Panel title="יעד חיסכון" icon="piggy">
        {loading ? (
          <StatusLine role="status" aria-busy="true">טוען יעדי חיסכון…</StatusLine>
        ) : (
          <StatusLine>
            עוד לא הוגדר יעד חיסכון.
            <Button $variant="soft" onClick={() => onNavigate('goals')}>
              <Icon name="plus" size={16} /> הגדר יעד
            </Button>
          </StatusLine>
        )}
      </Panel>
    )
  }
  const done = goal.remaining <= 0
  return (
    <Panel title="יעד החיסכון המוביל" icon="piggy">
      <Row
        onClick={() => onNavigate('goals')}
        aria-label={'יעד החיסכון ' + goal.name + ', ' + goal.percent + ' אחוז. פתיחת עמוד היעדים'}
      >
        <GoalIcon><Icon name={done ? 'trophy' : 'piggy'} size={20} /></GoalIcon>
        <Meta>
          <Name>{goal.name}</Name>
          <Sub>
            {done ? 'היעד הושג'
              : 'נשאר עוד ' + fmt(goal.remaining) + ' מתוך ' + fmt(goal.target_amount)}
          </Sub>
        </Meta>
        <TrackWrap>
          <ProgressBar
            percent={goal.percent}
            color={done ? theme.income : theme.accent}
            label={'התקדמות יעד ' + goal.name}
          />
        </TrackWrap>
        <Percent $done={done}>{goal.percent}%</Percent>
        <Icon name="chevron-left" size={18} />
      </Row>
    </Panel>
  )
}
