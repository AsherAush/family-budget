import styled from 'styled-components'
import { Dot } from './ui/Dot.jsx'
import { Muted } from './ui/text.js'

export const Wrap = styled.div`
  display: flex; gap: 24px; align-items: center; flex-wrap: wrap;`
export const Svg = styled.svg`width: 190px; height: 190px; flex: none;`
export const BgCircle = styled.circle`
  fill: none; stroke: ${({ theme }) => theme.track}; stroke-width: 26;`
export const Seg = styled.circle`
  transition: stroke-dasharray .45s ease, stroke-dashoffset .45s ease;`
export const TotalText = styled.text`
  fill: ${({ theme }) => theme.text}; font-size: 21px; font-weight: 700;
  font-variant-numeric: tabular-nums;`
export const SubText = styled.text`
  fill: ${({ theme }) => theme.muted}; font-size: 12px;`
export const Legend = styled.ul`
  list-style: none; padding: 0; display: grid; gap: 8px; flex: 1; min-width: min(220px, 100%);`
export const LegendItem = styled.li`
  display: flex; align-items: center; gap: 9px; font-size: 14px;`
export const Swatch = styled(Dot)`margin-inline-end: 0;`
export const LegendName = styled.span`flex: 1;`
export const LegendPct = styled.em`
  color: ${({ theme }) => theme.muted}; font-style: normal;
  min-width: 52px; text-align: left; font-variant-numeric: tabular-nums;`
export const LegendEmpty = styled(Muted).attrs({ as: 'li' })``

export const LegendTotal = styled.li`
  display: flex; align-items: center; gap: 9px; font-size: 14px;
  font-weight: 700; padding-top: 8px;
  border-top: 1px solid ${({ theme }) => theme.border};
  font-variant-numeric: tabular-nums;
`
