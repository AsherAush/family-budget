import styled, { css } from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'
import { ChipRow } from './ui/Chip.jsx'
import { Dot } from './ui/Dot.jsx'
import { Input } from './ui/fields.js'

export const Loading = styled.p`
  color: ${({ theme }) => theme.muted}; text-align: center;`

export const NetWorth = styled.section`
  text-align: center; padding: 36px 24px; border-radius: 24px;
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  box-shadow: 0 1px 2px ${({ theme }) => theme.shadow},
    0 1px 6px color-mix(in srgb, ${({ theme }) => theme.shadow} 55%, transparent);
  display: grid; gap: 6px; justify-items: center;`
export const NetWorthLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-size: 16px; font-weight: 600;`
export const NetWorthValue = styled.strong`
  font-size: 52px; font-weight: 700; line-height: 1.3;
  color: ${({ theme, $neg }) => ($neg ? theme.red : theme.text)};
  @media (max-width: 640px) { font-size: 40px; }`
export const NetWorthSub = styled.small`color: ${({ theme }) => theme.muted};`
export const RatioBar = styled.div`
  display: flex; width: min(560px, 100%); height: 12px; border-radius: 99px;
  overflow: hidden; background: ${({ theme }) => theme.track}; margin-top: 12px;`
export const RatioFill = styled.i`
  display: block; height: 100%; transition: width .4s ease;
  width: ${({ $width }) => $width || 0}%;
  background: ${({ theme, $tone }) => ($tone === 'assets' ? theme.green : theme.red)};`
export const ChartLegend = styled.p`
  margin-top: 12px; color: ${({ theme }) => theme.muted};
  font-size: 13.5px; text-align: center;`
export const LegendDot = styled(Dot)`
  ${({ $spaced }) => $spaced && css`margin-inline-start: 16px;`}`

export const BalanceGrid = styled.section`
  display: grid; grid-template-columns: 1fr 1fr; gap: 18px; align-items: start;
  @media (max-width: 900px) { grid-template-columns: 1fr; }`
export const BalanceCard = styled(Card)`
  @media (max-width: 820px) { padding: 19px; }`
export const BalanceTitle = styled.h2`
  display: flex; justify-content: space-between; align-items: center;`
export const BalanceTotal = styled.span`
  color: ${({ theme, $kind }) => ($kind === 'asset' ? theme.green : theme.red)};`

export const SummaryTable = styled.table`
  width: 100%; border-collapse: collapse;
  th { text-align: right; color: ${({ theme }) => theme.muted}; font-size: 13px;
    font-weight: 600; padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.border}; }
  td { padding: 10px; border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; }
  tr:hover td { background: ${({ theme }) => theme.rowHover}; }`
export const TotalRow = styled.tr`
  td { font-weight: 700; border-top: 1px solid ${({ theme }) => theme.border};
    border-bottom: none; }`
export const AmtCell = styled.td`
  text-align: left; font-weight: 700; white-space: nowrap;
  font-variant-numeric: tabular-nums;`
export const DelCell = styled.td`width: 44px; text-align: center;`
export const EmptyCell = styled.td`
  color: ${({ theme }) => theme.muted}; text-align: center;`
export const DeleteButton = styled(Button)`
  padding: 5px 12px; color: ${({ theme }) => theme.muted}; font-size: 14px;
  &:hover { color: ${({ theme }) => theme.red};
    background: color-mix(in srgb, ${({ theme }) => theme.red} 9%, ${({ theme }) => theme.panel});
    border-color: color-mix(in srgb, ${({ theme }) => theme.red} 35%, transparent); }`

export const SuggestionRow = styled(ChipRow)`gap: 7px; margin: 16px 0 12px;`
export const BalForm = styled.form`display: flex; gap: 8px; flex-wrap: wrap;`
export const NameInput = styled(Input)`flex: 1; min-width: 140px;`
export const AmountInput = styled(Input)`width: 130px;`
