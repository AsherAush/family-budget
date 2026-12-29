import styled from 'styled-components'
import { Card } from '../ui/Card.jsx'

export const Panel = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
`
export const Title = styled.h3`
  margin: 0; display: inline-flex; align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`
export const SubTitle = styled.h4`
  margin: 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 600;
`
export const Bars = styled.div`
  display: grid; grid-auto-flow: column; grid-auto-columns: 1fr;
  gap: ${({ theme }) => theme.spacing[2]}; align-items: end;
`
export const Col = styled.div`
  display: grid; gap: 6px; justify-items: center; min-width: 0;
`
export const Pair = styled.div`
  display: flex; align-items: end; gap: 3px; height: 110px;
  border-bottom: 1px solid ${({ theme }) => theme.border};
`
export const BarWrap = styled.div`
  display: grid; justify-items: center; align-content: end; gap: 4px;
  height: 100%;
`
export const BarValue = styled.span`
  font-size: ${({ theme }) => theme.typography.caption.size}; font-weight: 600;
  color: ${({ theme }) => theme.muted}; font-variant-numeric: tabular-nums;
  white-space: nowrap;
  @media ${({ theme }) => theme.media.sm} { display: none; }
`
export const Bar = styled.div`
  width: 12px; border-radius: 6px 6px 2px 2px; min-height: 3px;
  height: ${({ $h }) => Math.max(3, $h)}%;
  background: ${({ theme, $kind }) =>
    $kind === 'income' ? theme.income
      : $kind === 'saving' ? theme.saving : theme.expense};
  transition: height ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut};
  @media (prefers-reduced-motion: reduce) { transition: none; }
`
export const MonthLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.caption.size};
  white-space: nowrap;
`
export const MonthNet = styled.span`
  font-size: ${({ theme }) => theme.typography.caption.size}; font-weight: 700;
  font-variant-numeric: tabular-nums; white-space: nowrap;
  color: ${({ theme, $neg }) => ($neg ? theme.expense : theme.income)};
`
export const Legend = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[4]};
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-weight: 600; flex-wrap: wrap;
`
export const Dot = styled.span`
  display: inline-block; width: 10px; height: 10px; border-radius: 3px;
  margin-inline-end: 6px;
  background: ${({ theme, $kind }) =>
    $kind === 'income' ? theme.income
      : $kind === 'saving' ? theme.saving : theme.expense};
`
export const WeekdayGrid = styled.div`
  display: grid; grid-template-columns: repeat(7, 1fr);
  gap: ${({ theme }) => theme.spacing[2]};
  @media ${({ theme }) => theme.media.sm} {
    grid-template-columns: repeat(4, 1fr);
  }
`
export const Day = styled.div`
  text-align: center; padding: ${({ theme }) => theme.spacing[3]} 4px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme, $hot }) => ($hot ? theme.accentSoft : theme.hover)};
  color: ${({ theme }) => theme.text};
  display: grid; gap: 2px; align-content: start;
`
export const DayName = styled.div`
  color: ${({ theme }) => theme.muted}; font-weight: 700;
  font-size: ${({ theme }) => theme.typography.caption.size};
`
export const DayAmount = styled.div`
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 700;
  font-variant-numeric: tabular-nums;
`
export const DayMeta = styled.div`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.caption.size};
`
/** Full values for screen readers (visible labels are compact). */
export const SrOnly = styled.div`
  position: absolute; width: 1px; height: 1px; overflow: hidden;
  clip-path: inset(50%); white-space: nowrap;
`
