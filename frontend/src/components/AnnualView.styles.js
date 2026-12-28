import styled, { css } from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'
import { Dot } from './ui/Dot.jsx'
import { Input } from './ui/fields.js'

export const YearNav = styled.div`
  display: flex; align-items: center; gap: 10px; justify-content: center;`
export const NavButton = styled(Button)`
  width: 38px; height: 38px; padding: 0; font-size: 21px; line-height: 1.2;
  border-radius: 50%; color: ${({ theme }) => theme.muted};
  &:hover { color: ${({ theme }) => theme.text}; }
  .icon { margin-inline-end: 0; }`
export const YearTitle = styled.strong`
  font-size: 17px; font-weight: 700; min-width: 110px; text-align: center;
  @media (max-width: 820px) { min-width: 0; font-size: 16px; }`
export const YearInput = styled(Input)`width: 96px; text-align: center;`
export const Loading = styled.p`
  color: ${({ theme }) => theme.muted}; text-align: center;`

export const Kpis = styled.section`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px;`
export const Kpi = styled.div`
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: 0 1px 2px ${({ theme }) => theme.shadow},
    0 1px 6px color-mix(in srgb, ${({ theme }) => theme.shadow} 55%, transparent);
  padding: 20px; display: grid; gap: 6px;`
export const KpiLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-size: 14px; font-weight: 600;`
export const KpiValue = styled.strong`
  font-size: 28px; font-weight: 700; line-height: 1.35;
  color: ${({ theme, $tone, $negative }) =>
    $tone === 'income' ? theme.green
    : $tone === 'expense' ? theme.red
    : $tone === 'saving' ? theme.blue
    : $negative ? theme.red : 'inherit'};
  @media (max-width: 640px) { font-size: 23px; }`

export const Panel = styled(Card)`
  @media (max-width: 820px) { padding: 19px; }`
export const TableScrollPanel = styled(Panel)`overflow-x: auto;`

export const BarChart = styled.div`
  display: grid; grid-template-columns: repeat(12, 1fr); gap: 8px;
  height: 240px; padding-top: 10px;
  @media (max-width: 640px) { gap: 3px; height: 190px; }`
export const BarCol = styled.div`
  display: grid; grid-template-rows: 1fr auto; gap: 8px; text-align: center;`
export const Bars = styled.div`
  display: flex; align-items: flex-end; justify-content: center; gap: 4px;
  height: 100%; border-bottom: 1px solid ${({ theme }) => theme.border};`
export const Bar = styled.i`
  width: 42%; max-width: 26px; min-height: 2px; border-radius: 6px 6px 0 0;
  transition: height .4s ease;
  height: ${({ $height }) => $height || 0}%;
  background: ${({ theme, $tone }) => ($tone === 'income' ? theme.green : theme.red)};`
export const BarLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-size: 12.5px;
  @media (max-width: 640px) { font-size: 10.5px; }`
export const ChartLegend = styled.p`
  margin-top: 12px; color: ${({ theme }) => theme.muted};
  font-size: 13.5px; text-align: center;`
export const LegendDot = styled(Dot)`
  ${({ $spaced }) => $spaced && css`margin-inline-start: 16px;`}`

export const SummaryTable = styled.table`
  width: 100%; border-collapse: collapse;
  th { text-align: right; color: ${({ theme }) => theme.muted}; font-size: 13px;
    font-weight: 600; padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.border}; }
  td { padding: 10px; border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; }
  tr:hover td { background: ${({ theme }) => theme.rowHover}; }`
export const AnnualTableEl = styled(SummaryTable)`
  min-width: 760px;
  td, th { white-space: nowrap; }`
export const TotalRow = styled.tr`
  td { font-weight: 700; border-top: 1px solid ${({ theme }) => theme.border};
    border-bottom: none; }`
export const ToneCell = styled.td`
  color: ${({ theme, $tone }) => ($tone === 'neg' ? theme.red : theme.green)};`
export const BarCell = styled.td`width: 34%;`
export const BarHeadCell = styled.th`width: 34%;`
export const EmptyCell = styled.td`
  color: ${({ theme }) => theme.muted}; text-align: center;`
