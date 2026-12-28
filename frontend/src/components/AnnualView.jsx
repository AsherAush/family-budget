import { useTheme } from 'styled-components'
import { PALETTE } from '../domain/constants.js'
import { MONTHS, fmt } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import Icon from './icons/Icon.jsx'
import { Dot } from './ui/Dot.jsx'
import ProgressBar from './ui/ProgressBar.jsx'
import {
  AnnualTableEl, Bar, BarCell, BarChart, BarCol, BarHeadCell, BarLabel, Bars,
  ChartLegend, EmptyCell, Kpi, KpiLabel, KpiValue, Kpis, LegendDot, Loading,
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
        <KpiLabel><Icon name="scale" size={16} /> נטו שנתי</KpiLabel>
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
  return (
    <TableScrollPanel>
      <h2>טבלת סיכום שנתי</h2>
      <AnnualTableEl>
        <thead><tr><th>חודש</th><th>הכנסות</th><th>הוצאות</th><th>נטו</th><th>השקעות</th>
          <th>השקעות מצטבר</th><th>אחוז השקעה</th><th>נטו מצטבר</th></tr></thead>
        <tbody>
          {annual.months.map((m, i) => (
            <tr key={i}>
              <td>{MONTHS[i]}</td><ToneCell $tone="pos">{fmt(m.income)}</ToneCell>
              <ToneCell $tone="neg">{fmt(m.expense)}</ToneCell>
              <ToneCell $tone={m.net < 0 ? 'neg' : 'pos'}>{fmt(m.net)}</ToneCell>
              <td>{fmt(m.saving)}</td><td>{fmt(m.cumulative_saving)}</td>
              <td>{m.saving_rate}%</td>
              <ToneCell $tone={m.cumulative_net < 0 ? 'neg' : 'pos'}>{fmt(m.cumulative_net)}</ToneCell>
            </tr>
          ))}
          <TotalRow><td>סך הכל</td><td>{fmt(annual.total_income)}</td>
            <td>{fmt(annual.total_expense)}</td>
            <td>{fmt(annual.total_income - annual.total_expense)}</td>
            <td>{fmt(annual.total_saving)}</td><td colSpan="3"></td></TotalRow>
        </tbody>
      </AnnualTableEl>
    </TableScrollPanel>
  )
}

function AnnualCategoryTable({ byCategory }) {
  return (
    <Panel>
      <h2>הוצאות לפי קטגוריה, כל השנה</h2>
      <SummaryTable>
        <thead><tr><th>קטגוריה</th><th>סכום</th><th>אחוז</th><BarHeadCell></BarHeadCell></tr></thead>
        <tbody>
          {(byCategory || []).map(([c, v, pct], i) => (
            <tr key={c}>
              <td><Dot $color={PALETTE[i % PALETTE.length]} /><CategoryIcon category={c} size={16} /> {c}</td>
              <td>{fmt(v)}</td><td>{Number(pct).toFixed(1)}%</td>
              <BarCell><ProgressBar percent={pct} color={PALETTE[i % PALETTE.length]} /></BarCell>
            </tr>
          ))}
          {!(byCategory || []).length && <tr><EmptyCell colSpan="4">אין הוצאות בשנה זו עדיין</EmptyCell></tr>}
        </tbody>
      </SummaryTable>
    </Panel>
  )
}

export default function AnnualView({ year, onYearChange, annual }) {
  return (
    <>
      <YearNav>
        <NavButton onClick={() => onYearChange(year - 1)} title="שנה קודמת" aria-label="שנה קודמת"><Icon name="chevron-right" /></NavButton>
        <YearTitle>סיכום שנתי {year}</YearTitle>
        <YearInput type="number" value={year} min="2000" max="2100" aria-label="שנה"
               onChange={e => e.target.value && onYearChange(Number(e.target.value))} />
        <NavButton onClick={() => onYearChange(year + 1)} title="שנה הבאה" aria-label="שנה הבאה"><Icon name="chevron-left" /></NavButton>
      </YearNav>
      {!annual && <Loading>טוען…</Loading>}
      {annual && <>
        <AnnualKpis annual={annual} />
        <MonthlyBarChart months={annual.months} />
        <AnnualTable annual={annual} />
        <AnnualCategoryTable byCategory={annual.by_category} />
      </>}
    </>
  )
}
