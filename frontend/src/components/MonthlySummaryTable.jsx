import { PALETTE } from '../domain/constants.js'
import { fmt, percent } from '../utils/format.js'
import CategoryIcon from './icons/CategoryIcon.jsx'
import { Dot } from './ui/Dot.jsx'
import { Table, TotalRow } from './MonthlySummaryTable.styles.js'

export default function MonthlySummaryTable({ summary }) {
  return (
    <Table>
      <thead><tr><th>קטגוריה</th><th>סכום</th><th>אחוז</th></tr></thead>
      <tbody>
        {(summary.by_category || []).map(([c, v], i) => (
          <tr key={c}>
            <td><Dot $color={PALETTE[i % PALETTE.length]} /><CategoryIcon category={c} size={16} /> {c}</td>
            <td>{fmt(v)}</td>
            <td>{percent(v, summary.expense)}%</td>
          </tr>
        ))}
        <TotalRow><td>סך הכל</td><td>{fmt(summary.expense)}</td><td>100%</td></TotalRow>
      </tbody>
    </Table>
  )
}
