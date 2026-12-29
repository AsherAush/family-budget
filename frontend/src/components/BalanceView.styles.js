import styled from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'
import { ChipRow } from './ui/Chip.jsx'
import { Dot } from './ui/Dot.jsx'

export const NetWorth = styled.section`
  text-align: center; padding: ${({ theme }) => theme.spacing[8]} ${({ theme }) => theme.spacing[6]};
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  box-shadow: ${({ theme }) => theme.shadowSm};
  display: grid; gap: ${({ theme }) => theme.spacing[2]}; justify-items: center;
`
export const NetWorthLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
`
export const NetWorthValue = styled.strong`
  font-size: 52px; font-weight: 800; line-height: 1.25;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $neg }) => ($neg ? theme.expense : theme.text)};
  @media ${({ theme }) => theme.media.sm} { font-size: 40px; }
`
export const NetWorthSub = styled.small`
  color: ${({ theme }) => theme.muted};
  font-variant-numeric: tabular-nums;
`
export const RatioBar = styled.div`
  display: flex; width: min(560px, 100%); height: 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  overflow: hidden; background: ${({ theme }) => theme.track};
  margin-top: ${({ theme }) => theme.spacing[3]};
`
export const RatioFill = styled.i`
  display: block; height: 100%;
  transition: width ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut};
  @media (prefers-reduced-motion: reduce) { transition: none; }
  width: ${({ $width }) => $width || 0}%;
  background: ${({ theme, $tone }) =>
    ($tone === 'assets' ? theme.income : theme.expense)};
`
export const RatioEmpty = styled.p`
  margin: ${({ theme }) => theme.spacing[2]} 0 0;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const ChartLegend = styled.p`
  margin: ${({ theme }) => theme.spacing[2]} 0 0;
  display: flex; flex-wrap: wrap; justify-content: center;
  gap: ${({ theme }) => theme.spacing[4]};
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
`
export const LegendDot = styled(Dot)`margin-inline-end: 6px;`

export const BalanceGrid = styled.section`
  display: grid; grid-template-columns: 1fr 1fr;
  gap: ${({ theme }) => theme.spacing[5]}; align-items: start;
  @media ${({ theme }) => theme.media.monthly} { grid-template-columns: 1fr; }
`
export const BalanceCard = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  align-content: start;
`
export const BalanceTitle = styled.h2`
  margin: 0; display: flex; justify-content: space-between; align-items: center;
  gap: ${({ theme }) => theme.spacing[3]}; flex-wrap: wrap;
  span { display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]}; }
`
export const BalanceTotal = styled.span`
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $kind }) => ($kind === 'asset' ? theme.income : theme.expense)};
`
export const ItemList = styled.ul`
  list-style: none; padding: 0; margin: 0; display: grid;
  li {
    display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[1]};
    border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  }
  li:hover { background: ${({ theme }) => theme.rowHover}; }
`
export const NameCell = styled.span`flex: 1; min-width: 0; overflow-wrap: anywhere;`
export const AmtCell = styled.span`
  font-weight: 700; white-space: nowrap;
  font-variant-numeric: tabular-nums;
`
export const DelCell = styled.span`flex: none; width: 44px; text-align: center;`
export const TotalRow = styled.li`
  font-weight: 700; border-bottom: none !important;
  border-top: 1px solid ${({ theme }) => theme.border};
`
export const DeleteButton = styled(Button)`
  min-width: 44px; min-height: 44px; padding: 8px 12px;
  color: ${({ theme }) => theme.muted};
  &:hover:not(:disabled) {
    color: ${({ theme }) => theme.expense};
    background: ${({ theme }) => theme.expenseSoft};
    border-color: color-mix(in srgb, ${({ theme }) => theme.expense} 35%, transparent);
  }
`
export const SuggestionRow = styled(ChipRow)`
  gap: ${({ theme }) => theme.spacing[2]};
  button { min-height: 40px; }
`
export const BalForm = styled.form`
  display: flex; align-items: end; gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
  > button { min-height: 44px; }
`
export const Field = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  flex: 1 1 160px; min-width: 0;
  input { min-height: 44px; }
`
export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
