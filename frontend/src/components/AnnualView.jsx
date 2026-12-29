import { useTheme } from 'styled-components'
import { getCategoryColor } from '../theme/tokens.js'
import { MONTHS, fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import { Dot } from './ui/Dot.jsx'
import ErrorState from './ui/ErrorState.jsx'
import PageSkeleton from './ui/PageSkeleton.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import {
  AnnualTableEl, Bar, BarCell, BarChart, BarCol, BarHeadCell, BarLabel, Bars,
  ChartLegend, EmptyCell, Kpi, KpiLabel, KpiValue, Kpis, LegendDot,
  NavButton, Panel, SummaryTable, TableScrollPanel, ToneCell, TotalRow,
  YearInput, YearNav, YearTitle,
} from './AnnualView.styles.js'

function AnnualKpis({ annual }) {
  const net = annual.total_income - annual.total_expense - annual.total_saving
  return (
    <Kpis>
      <Kpi><KpiLabel><Icon name="wallet" size={16} /> הכנסות השנה</KpiLabel><KpiValue $tone="income">{fmt(annual.total_income)}</KpiValue></Kpi>
      <Kpi><KpiLabel><Icon name="shopping-cart" size={16} /> הוצאות השנה</KpiLabel><KpiValue $tone="expense">{fmt(annual.total_expense)}</KpiValue></Kpi>
      <Kpi><KpiLabel><Icon name="trending-up" size={16} /> השקעות וחסכונות</KpiLabel><KpiValue $tone="saving">{fmt(annual.total_saving)}</KpiValue></Kpi>
      <Kpi>
        <KpiLabel><Icon name="scale" size={16} /> נטו שנתי אחרי חיסכון</KpiLabel>
        <KpiValue $tone="balance" $negative={net < 0}>{fmt(net)}</KpiValue>
      </Kpi>
    </Kpis>
  )
}

function MonthlyBarChart({ months }) {
  const theme = useTheme()
  const max = Math.max(1, ...months.map(x => Math.max(x.income, x.expense)))
  return (
    <Panel>
      <h2>הכנסות מול הוצאות לפי חודש</h2>
      <BarChart>
        {months.map((m, i) => (
          <BarCol key={i} title={`${MONTHS[i]}: הכנסות ${fmt(m.income)}, הוצאות ${fmt(m.expense)}`}>
            <Bars>
              <Bar $tone="income" $height={m.income / max * 100} />
              <Bar $tone="expense" $height={m.expense / max * 100} />
            </Bars>
            <BarLabel>{MONTHS[i]}</BarLabel>
          </BarCol>
        ))}
      </BarChart>
      <ChartLegend><LegendDot $color={theme.green} /> הכנסות
        <LegendDot $color={theme.red} $spaced /> הוצאות</ChartLegend>
    </Panel>
  )
}

function AnnualTable({ annual }) {
  // One "net" definition everywhere: income - expense - saving.
  // That matches the monthly balance, the backend cumulative_net and
  // the annual KPI; the backend per-month `net` field (income -
  // expense only) is deliberately not used here.
  const netAfterSaving = m => m.income - m.expense - m.saving
  return (
    <TableScrollPanel>
      <h2>טבלת סיכום שנתי</h2>
      <AnnualTableEl>
        <thead><tr><th>חודש</th><th>הכנסות</th><th>הוצאות</th><th>נטו אחרי חיסכון</th><th>השקעות</th>
          <th>השקעות מצטבר</th><th>אחוז השקעה</th><th>נטו מצטבר אחרי חיסכון</th></tr></thead>
        <tbody>
          {annual.months.map((m, i) => (
            <tr key={i}>
              <td>{MONTHS[i]}</td><ToneCell $tone="pos">{fmt(m.income)}</ToneCell>
              <ToneCell $tone="neg">{fmt(m.expense)}</ToneCell>
              <ToneCell $tone={netAfterSaving(m) < 0 ? 'neg' : 'pos'}>{fmt(netAfterSaving(m))}</ToneCell>
              <td>{fmt(m.saving)}</td><td>{fmt(m.cumulative_saving)}</td>
              <td>{m.saving_rate}%</td>
              <ToneCell $tone={m.cumulative_net < 0 ? 'neg' : 'pos'}>{fmt(m.cumulative_net)}</ToneCell>
            </tr>
          ))}
          <TotalRow><td>סך הכל</td><td>{fmt(annual.total_income)}</td>
            <td>{fmt(annual.total_expense)}</td>
            <td>{fmt(annual.total_income - annual.total_expense - annual.total_saving)}</td>
            <td>{fmt(annual.total_saving)}</td><td colSpan="3"></td></TotalRow>
        </tbody>
      </AnnualTableEl>
    </TableScrollPanel>
  )
}

function AnnualCategoryTable({ byCategory }) {
  const theme = useTheme()
  return (
    <Panel>
      <h2>הוצאות לפי קטגוריה, כל השנה</h2>
      <SummaryTable>
        <thead><tr><th>קטגוריה</th><th>סכום</th><th>אחוז</th><BarHeadCell></BarHeadCell></tr></thead>
        <tbody>
          {(byCategory || []).map(([c, v, pct]) => (
            <tr key={c}>
              <td><Dot $color={getCategoryColor(theme, c)} /><CategoryIcon category={c} size={16} /> {c}</td>
              <td>{fmt(v)}</td><td>{Number(pct).toFixed(1)}%</td>
              <BarCell><ProgressBar percent={pct} color={getCategoryColor(theme, c)} /></BarCell>
            </tr>
          ))}
          {!(byCategory || []).length && <tr><EmptyCell colSpan="4">אין הוצאות בשנה זו עדיין</EmptyCell></tr>}
        </tbody>
      </SummaryTable>
    </Panel>
  )
}

export default function AnnualView({ year, onYearChange, annual, loading, error, onRetry }) {
  return (
    <>
      <YearNav>
        <NavButton onClick={() => onYearChange(year - 1)} title="שנה קודמת" aria-label="שנה קודמת"><Icon name="chevron-right" /></NavButton>
        <YearTitle>סיכום שנתי {year}</YearTitle>
        <YearInput type="number" value={year} min="2000" max="2100" aria-label="שנה"
               onChange={e => e.target.value && onYearChange(Number(e.target.value))} />
        <NavButton onClick={() => onYearChange(year + 1)} title="שנה הבאה" aria-label="שנה הבאה"><Icon name="chevron-left" /></NavButton>
      </YearNav>
      {error && !annual && (
        <ErrorState title="לא הצלחנו לטעון את הסיכום השנתי" message={error} onRetry={onRetry} />
      )}
      {!annual && !error && <PageSkeleton label="טוען את הסיכום השנתי…" />}
      {annual && <>
        {error && (
          <ErrorState compact title="הרענון נכשל, מוצגים נתוני השנה האחרונים"
            message={error} onRetry={onRetry} />
        )}
        <AnnualKpis annual={annual} />
        <MonthlyBarChart months={annual.months} />
        <AnnualTable annual={annual} />
        <AnnualCategoryTable byCategory={annual.by_category} />
      </>}
    </>
  )
}
