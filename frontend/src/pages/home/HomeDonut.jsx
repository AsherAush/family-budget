import DonutChart from '../../components/DonutChart.jsx'
import Icon from '../../components/icons/Icon.jsx'
import { Button } from '../../components/ui/Button.jsx'
import { EmptyState } from '../../components/ui/text.js'
import { Panel, PanelHead, PanelTitle } from './HomeDonut.styles.js'

export default function HomeDonut({ summary, onNavigate }) {
  return (
    <Panel>
      <PanelHead>
        <PanelTitle><Icon name="donut" size={20} /> לאן הולך הכסף?</PanelTitle>
        <Button $variant="ghost" onClick={() => onNavigate('monthly')}>לפירוט <Icon name="chevron-left" size={16} /></Button>
      </PanelHead>
      {summary?.expense > 0
        ? <DonutChart data={(summary.by_category || []).slice(0, 5)} total={summary.expense} />
        : <EmptyState as="p"><Icon name="donut" size={20} /> עדיין אין הוצאות החודש.<br />הוסף הוצאה מהירה למעלה, ונתחיל.</EmptyState>}
    </Panel>
  )
}
