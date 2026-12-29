import { fmt } from '../../utils/format.js'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import Icon from '../icons/Icon.jsx'
import { Button } from '../ui/Button.jsx'
import {
  ChangeBadge, MoverAmounts, MoverItem, MoverName, MoversList,
  MoversPanel as Panel, MoversTitle,
} from '../InsightsPanel.styles.js'

/** Categories that moved most vs the previous month with data. */
export default function MoversPanel({ movers, prevLabel, onNavigate }) {
  const rows = (movers || []).slice(0, 5)
  if (!rows.length) return null
  return (
    <Panel>
      <MoversTitle>
        <Icon name="trending-up" /> מה זז החודש{prevLabel ? ` מול ${prevLabel}` : ''}
      </MoversTitle>
      <MoversList>
        {rows.map(m => (
          <MoverItem key={m.category}>
            <MoverName>
              <CategoryIcon category={m.category} size={16} /> {m.category}
            </MoverName>
            <MoverAmounts>
              {fmt(m.before)} <Icon name="chevron-left" size={14} /> {fmt(m.now)}
            </MoverAmounts>
            <ChangeBadge $tone={m.change > 0 ? 'bad' : m.change < 0 ? 'good' : 'flat'}>
              <Icon name={m.change > 0 ? 'arrow-up' : m.change < 0 ? 'arrow-down' : 'minus'} size={14} />
              {fmt(Math.abs(m.change))}
              {m.change_pct !== null && m.change_pct !== undefined
                ? ` (${Math.abs(m.change_pct).toFixed(0)}%)` : ''}
            </ChangeBadge>
            <Button type="button" $variant="ghost" $size="sm"
              aria-label={`קביעת תקציב ל${m.category}`}
              onClick={() => onNavigate('budgets')}>
              תקציב
            </Button>
          </MoverItem>
        ))}
      </MoversList>
    </Panel>
  )
}
