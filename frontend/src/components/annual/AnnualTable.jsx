import { MONTHS, fmt } from '../../utils/format.js'
import Panel from '../ui/Panel.jsx'
import {
  AnnualTableEl, MonthButton, ScrollWrap, SrCaption, StickyCell,
  StickyHead, ToneCell, TotalRow,
} from '../AnnualView.styles.js'

/**
 * Twelve-month table. One "net" definition everywhere (Phase A):
 * income − expense − saving, matching the KPI and cumulative net.
 * The heading sits outside the horizontal scroll area and the
 * month column stays sticky while scrolling sideways.
 */
export default function AnnualTable({ year, annual, onOpenMonth }) {
  const netAfterSaving = m => m.income - m.expense - m.saving
  return (
    <Panel title="טבלת סיכום שנתי" icon="calendar">
      <ScrollWrap>
        <AnnualTableEl>
          <SrCaption>
            סיכום חודשי לשנת {year}: הכנסות, הוצאות, נטו אחרי חיסכון,
            השקעות וחסכונות, וסכומים מצטברים
          </SrCaption>
          <thead>
            <tr>
              <StickyHead scope="col">חודש</StickyHead>
              <th scope="col">הכנסות</th>
              <th scope="col">הוצאות</th>
              <th scope="col">נטו אחרי חיסכון</th>
              <th scope="col">השקעות וחסכונות</th>
              <th scope="col">חיסכון מצטבר</th>
              <th scope="col">אחוז חיסכון</th>
              <th scope="col">נטו מצטבר אחרי חיסכון</th>
            </tr>
          </thead>
          <tbody>
            {annual.months.map((m, i) => (
              <tr key={i}>
                <StickyCell as="th" scope="row">
                  <MonthButton type="button" onClick={() => onOpenMonth(i + 1)}
                    aria-label={`מעבר לעמוד החודשי של ${MONTHS[i]} ${year}`}>
                    {MONTHS[i]}
                  </MonthButton>
                </StickyCell>
                <ToneCell $tone="pos">{fmt(m.income)}</ToneCell>
                <ToneCell $tone="neg">{fmt(m.expense)}</ToneCell>
                <ToneCell $tone={netAfterSaving(m) < 0 ? 'neg' : 'pos'}>
                  {fmt(netAfterSaving(m))}
                </ToneCell>
                <td>{fmt(m.saving)}</td>
                <td>{fmt(m.cumulative_saving)}</td>
                <td>{m.saving_rate}%</td>
                <ToneCell $tone={m.cumulative_net < 0 ? 'neg' : 'pos'}>
                  {fmt(m.cumulative_net)}
                </ToneCell>
              </tr>
            ))}
            <TotalRow>
              <StickyCell as="th" scope="row">סך הכל</StickyCell>
              <td>{fmt(annual.total_income)}</td>
              <td>{fmt(annual.total_expense)}</td>
              <td>{fmt(annual.total_income - annual.total_expense - annual.total_saving)}</td>
              <td>{fmt(annual.total_saving)}</td>
              <td colSpan="3"></td>
            </TotalRow>
          </tbody>
        </AnnualTableEl>
      </ScrollWrap>
    </Panel>
  )
}
