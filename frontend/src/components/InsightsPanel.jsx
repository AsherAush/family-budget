import { monthLabel } from '../utils/format.js'
import Icon from './icons/Icon.jsx'
import { Button } from './ui/Button.jsx'
import TrendChart from './insights/TrendChart.jsx'
import {
  ComparisonCard, ForecastCard, HighlightsCard, SavingRateCard,
} from './insights/InsightCards.jsx'
import MoversPanel from './insights/MoversPanel.jsx'
import { buildInsightStory } from './insights/insightStory.js'
import {
  InsightGrid, InsightsSection, LeadActions, LeadEyebrow, LeadHeadline,
  LeadStory, LeadSubline,
} from './InsightsPanel.styles.js'

/**
 * Insights: one lead story + four supporting cards (comparison,
 * saving rate, forecast with method, highlights), then the trend /
 * weekday charts and category movers. Budgets live on the budgets
 * page only — no duplicated overview here (audit F).
 */
export default function InsightsPanel({ insights, summary, month, onNavigate }) {
  if (!insights) return null
  const story = buildInsightStory(insights, summary)
  const prevLabel = insights.previous_month ? monthLabel(insights.previous_month) : null
  return (
    <InsightsSection>
      <LeadStory $tone={story.tone}>
        <LeadEyebrow><Icon name="sparkles" size={16} /> הסיפור של {monthLabel(month)}</LeadEyebrow>
        <LeadHeadline>{story.headline}</LeadHeadline>
        {story.subline && <LeadSubline>{story.subline}</LeadSubline>}
        <LeadActions>
          <Button type="button" $variant="primary" onClick={() => onNavigate('budgets')}>
            <Icon name="target" size={16} /> להגדרת תקציבים
          </Button>
          <Button type="button" onClick={() => onNavigate('monthly')}>
            <Icon name="calendar" size={16} /> לפירוט החודש
          </Button>
        </LeadActions>
      </LeadStory>
      <InsightGrid>
        <ComparisonCard insights={insights} summary={summary}
          prevLabel={prevLabel} onNavigate={onNavigate} />
        <SavingRateCard insights={insights} onNavigate={onNavigate} />
        <ForecastCard insights={insights} onNavigate={onNavigate} />
        <HighlightsCard insights={insights} onNavigate={onNavigate} />
      </InsightGrid>
      <TrendChart trend={insights.monthly_trend} weekday={insights.weekday_expense} />
      <MoversPanel movers={insights.category_movers} prevLabel={prevLabel}
        onNavigate={onNavigate} />
    </InsightsSection>
  )
}
