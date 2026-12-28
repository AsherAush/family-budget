import { useTheme } from 'styled-components'
import { fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import { Muted } from './ui/text.js'
import { List, Row, RowName, Title, TrackGrow, Wrap } from './BudgetsOverview.styles.js'

/** All category budgets at a glance, worst first. */
export default function BudgetsOverview({ budgets }) {
  const theme = useTheme()
  if (!budgets?.length) return null
  const sorted = [...budgets].sort((a, b) => (b.percent || 0) - (a.percent || 0))
  return (
    <Wrap>
      <Title><Icon name="target" /> תקציבים החודש</Title>
      <List>
        {sorted.map(b => {
          const level = b.percent >= 100 ? 'over' : b.percent >= 75 ? 'warn' : 'ok'
          const fill = level === 'over' ? theme.red : level === 'warn' ? theme.amber : theme.green
          return (
            <Row key={b.id}>
              <RowName><CategoryIcon category={b.category} size={16} /> {b.category}{b.subcategory ? ' · ' + b.subcategory : ''}</RowName>
              <TrackGrow><ProgressBar percent={b.percent || 0} color={fill} /></TrackGrow>
              <Muted>{fmt(b.spent)} / {fmt(b.monthly_limit)}</Muted>
              <strong>{Math.round(b.percent || 0)}%</strong>
            </Row>
          )
        })}
      </List>
    </Wrap>
  )
}
