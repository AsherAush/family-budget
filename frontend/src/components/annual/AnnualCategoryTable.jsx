import { useTheme } from 'styled-components'
import { getCategoryColor } from '../../theme/tokens.js'
import { fmt } from '../../utils/format.js'
import CategoryIcon from '../icons/CategoryIcon.jsx'
import { Dot } from '../ui/Dot.jsx'
import EmptyState from '../ui/EmptyState.jsx'
import Panel from '../ui/Panel.jsx'
import ProgressBar from '../ui/ProgressBar.jsx'
import { Muted } from '../ui/text.js'
import {
  BarCell, CategoryName, ScrollWrap, SrCaption, SummaryTable,
} from '../AnnualView.styles.js'

/** Annual expense breakdown by category, with share of the year. */
export default function AnnualCategoryTable({ year, byCategory, totalExpense }) {
  const theme = useTheme()
  const rows = byCategory || []
  return (
    <Panel title="הוצאות לפי קטגוריה, כל השנה" icon="donut">
      {rows.length ? (
        <>
          <Muted as="p">
            האחוז הוא חלקה של כל קטגוריה מסך הוצאות {year} ({fmt(totalExpense)}).
          </Muted>
          <ScrollWrap>
            <SummaryTable>
              <SrCaption>הוצאות שנת {year} לפי קטגוריה, סכום ואחוז מהסך</SrCaption>
              <thead>
                <tr>
                  <th scope="col">קטגוריה</th>
                  <th scope="col">סכום</th>
                  <th scope="col">אחוז מההוצאות</th>
                  <th scope="col"><span aria-hidden="true">יחס</span></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([category, value, pct]) => (
                  <tr key={category}>
                    <th scope="row">
                      <CategoryName>
                        <Dot $color={getCategoryColor(theme, category)} />
                        <CategoryIcon category={category} size={16} /> {category}
                      </CategoryName>
                    </th>
                    <td>{fmt(value)}</td>
                    <td>{Number(pct).toFixed(1)}%</td>
                    <BarCell>
                      <ProgressBar percent={pct}
                        color={getCategoryColor(theme, category)}
                        label={`חלקה של ${category} בהוצאות השנה`}
                        valueText={`${Number(pct).toFixed(1)} אחוז`} />
                    </BarCell>
                  </tr>
                ))}
              </tbody>
            </SummaryTable>
          </ScrollWrap>
        </>
      ) : (
        <EmptyState compact icon="donut" title="אין הוצאות בשנה זו עדיין" />
      )}
    </Panel>
  )
}
