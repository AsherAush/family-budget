import styled, { css } from 'styled-components'
import { Dot } from './ui/Dot.jsx'

export const Kpis = styled.section`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
`

export const MaxLabel = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
`
export const ChartGrid = styled.div`
  display: grid; grid-template-columns: repeat(12, 1fr);
  gap: ${({ theme }) => theme.spacing[1]};
`
/** One month column; a real button into that month (touch target). */
export const BarCol = styled.button`
  display: grid; grid-template-rows: 1fr auto auto; gap: 6px;
  text-align: center; min-width: 0; min-height: 44px;
  padding: ${({ theme }) => theme.spacing[2]} 2px;
  border: 1px solid transparent; border-radius: ${({ theme }) => theme.radii.md};
  background: transparent; cursor: pointer; font: inherit; color: inherit;
  &:hover { background: ${({ theme }) => theme.hover}; }
  &:focus-visible {
    outline: 2px solid color-mix(in srgb, ${({ theme }) => theme.accent} 60%, transparent); outline-offset: 2px;
  }
`
export const Bars = styled.span`
  display: flex; align-items: flex-end; justify-content: center; gap: 3px;
  height: 170px; border-bottom: 1px solid ${({ theme }) => theme.border};
  @media ${({ theme }) => theme.media.sm} { height: 120px; }
`
export const Bar = styled.i`
  width: 30%; max-width: 20px; min-height: 2px;
  border-radius: 6px 6px 0 0;
  transition: height ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut};
  @media (prefers-reduced-motion: reduce) { transition: none; }
  height: ${({ $height }) => $height || 0}%;
  background: ${({ theme, $tone }) =>
    $tone === 'income' ? theme.income
      : $tone === 'saving' ? theme.saving : theme.expense};
`
export const BarLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.caption.size};
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
`
export const BarNet = styled.span`
  font-size: ${({ theme }) => theme.typography.caption.size}; font-weight: 700;
  font-variant-numeric: tabular-nums; white-space: nowrap;
  color: ${({ theme, $neg }) => ($neg ? theme.expense : theme.income)};
  @media ${({ theme }) => theme.media.sm} { display: none; }
`
export const ChartLegend = styled.p`
  margin: 0; display: flex; flex-wrap: wrap; align-items: center;
  gap: ${({ theme }) => theme.spacing[4]};
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const LegendDot = styled(Dot)`
  background: ${({ theme, $tone }) =>
    $tone === 'income' ? theme.income
      : $tone === 'saving' ? theme.saving : theme.expense};
`

/** Horizontal scroll area; panel heading stays outside it. */
export const ScrollWrap = styled.div`
  overflow-x: auto; margin-inline: -4px; padding-inline: 4px;
`
export const SummaryTable = styled.table`
  width: 100%; border-collapse: collapse;
  font-variant-numeric: tabular-nums;
  th {
    text-align: start; color: ${({ theme }) => theme.muted};
    font-size: ${({ theme }) => theme.typography.bodySm.size};
    font-weight: 600; padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
    border-bottom: 1px solid ${({ theme }) => theme.border};
  }
  td {
    padding: ${({ theme }) => theme.spacing[3]};
    border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  }
  tbody tr:hover td, tbody tr:hover th { background: ${({ theme }) => theme.rowHover}; }
`
export const AnnualTableEl = styled(SummaryTable)`
  min-width: 820px;
  td, th { white-space: nowrap; }
`
const stickyFirst = css`
  position: sticky; inset-inline-start: 0; z-index: 1;
  background: ${({ theme }) => theme.panel};
  box-shadow: -1px 0 0 ${({ theme }) => theme.rowBorder};
`
export const StickyHead = styled.th`${stickyFirst}`
export const StickyCell = styled.td`
  ${stickyFirst}
  font-weight: 600; color: ${({ theme }) => theme.text};
`
export const MonthButton = styled.button`
  border: 0; background: transparent; cursor: pointer; font: inherit;
  font-weight: 600; color: ${({ theme }) => theme.accent};
  min-height: 40px; padding: 4px 2px; text-align: start;
  &:hover { text-decoration: underline; }
  &:focus-visible {
    outline: 2px solid color-mix(in srgb, ${({ theme }) => theme.accent} 60%, transparent); outline-offset: 2px;
    border-radius: ${({ theme }) => theme.radii.sm};
  }
`
export const TotalRow = styled.tr`
  td, th {
    font-weight: 700;
    border-top: 1px solid ${({ theme }) => theme.border};
    border-bottom: none;
  }
`
export const ToneCell = styled.td`
  color: ${({ theme, $tone }) => ($tone === 'neg' ? theme.expense : theme.income)};
`
export const BarCell = styled.td`width: 32%; min-width: 120px;`
export const CategoryName = styled.span`
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  font-weight: 600; color: ${({ theme }) => theme.text};
`
export const SrCaption = styled.caption`
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
`
