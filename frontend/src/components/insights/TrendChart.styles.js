import styled from 'styled-components'
import { Card } from '../ui/Card.jsx'

export const Panel = styled(Card)`display: grid; gap: 14px;`
export const Title = styled.h3`margin: 0; font-size: 17px;`
export const Bars = styled.div`
  display: grid; grid-auto-flow: column; grid-auto-columns: 1fr;
  gap: 10px; align-items: end; min-height: 150px;`
export const Col = styled.div`display: grid; gap: 6px; justify-items: center;`
export const Pair = styled.div`
  display: flex; align-items: end; gap: 3px; height: 110px;`
export const Bar = styled.div`
  width: 14px; border-radius: 6px 6px 2px 2px; min-height: 3px;
  height: ${({ $h }) => Math.max(3, $h)}%;
  background: ${({ theme, $kind }) => ($kind === 'income' ? theme.green : theme.red)};
  transition: height .35s ease;
  @media (prefers-reduced-motion: reduce) { transition: none; }`
export const MonthLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-size: 12.5px; font-weight: 600;`
export const Legend = styled.div`
  display: flex; gap: 16px; color: ${({ theme }) => theme.muted};
  font-size: 13px; font-weight: 600; flex-wrap: wrap;`
export const Dot = styled.span`
  display: inline-block; width: 10px; height: 10px; border-radius: 3px;
  margin-inline-end: 6px;
  background: ${({ theme, $kind }) => ($kind === 'income' ? theme.green : theme.red)};`
export const WeekdayGrid = styled.div`
  display: grid; grid-template-columns: repeat(7, 1fr); gap: 8px;`
export const Day = styled.div`
  text-align: center; padding: 10px 4px; border-radius: 12px;
  background: ${({ theme, $hot }) => ($hot ? theme.accentSoft : theme.hover)};
  color: ${({ theme }) => theme.text};`
export const DayName = styled.div`
  color: ${({ theme }) => theme.muted}; font-size: 12.5px; font-weight: 700;`
export const DayAmount = styled.div`
  font-size: 13.5px; font-weight: 700; font-variant-numeric: tabular-nums;`
