import styled, { css } from 'styled-components'
import { Button } from '../ui/Button.jsx'
import { Input } from '../ui/fields.js'

export const Card = styled.article`
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel2};
  border-radius: 16px; padding: 18px;
  display: flex; flex-direction: column; gap: 14px;
  transition: border-color .15s ease, box-shadow .15s ease;
  &:hover { box-shadow: 0 2px 10px ${({ theme }) => theme.shadow}; }
  ${({ $done, theme }) => $done && css`
    border-color: color-mix(in srgb, ${theme.green} 45%, transparent);`}
`

export const Head = styled.div`
  display: flex; align-items: center; gap: 16px;
`

export const RingWrap = styled.div`
  position: relative; flex: none; width: 84px; height: 84px;
  svg { transform: rotate(-90deg); display: block; }
`
export const RingTrack = styled.circle`
  fill: none; stroke: ${({ theme }) => theme.track}; stroke-width: 8;
`
export const RingFill = styled.circle`
  fill: none; stroke-width: 8; stroke-linecap: round;
  stroke: ${({ $color }) => $color};
  transition: stroke-dashoffset .6s ease;
  @media (prefers-reduced-motion: reduce) { transition: none; }
`
export const RingLabel = styled.span`
  position: absolute; inset: 0; display: grid; place-items: center;
  font-weight: 800; font-size: 17px; font-variant-numeric: tabular-nums;
`

export const Meta = styled.div`min-width: 0; flex: 1;`
export const Name = styled.h3`
  margin: 0 0 4px; font-size: 17px; overflow-wrap: anywhere;
`
export const Amounts = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted}; font-size: 14px;
  font-variant-numeric: tabular-nums;
  strong { color: ${({ theme }) => theme.text}; }
`
export const Remaining = styled.p`
  margin: 6px 0 0; font-size: 14px; font-weight: 600;
  color: ${({ theme, $done }) => ($done ? theme.green : theme.text)};
  font-variant-numeric: tabular-nums;
`
export const SubNote = styled.p`
  margin: 2px 0 0; font-size: 13px; color: ${({ theme }) => theme.muted};
  font-variant-numeric: tabular-nums;
`

export const Actions = styled.form`
  display: flex; gap: 8px; align-items: center;
`
export const AmountInput = styled(Input)`
  flex: 1; min-width: 0; padding: 8px 12px;
`
export const AddButton = styled(Button)`
  padding: 8px 16px; white-space: nowrap;
`
export const DeleteButton = styled(Button)`
  padding: 8px 10px; color: ${({ theme }) => theme.muted};
  &:hover { color: ${({ theme }) => theme.red};
    background: color-mix(in srgb, ${({ theme }) => theme.red} 9%, ${({ theme }) => theme.panel});
    border-color: color-mix(in srgb, ${({ theme }) => theme.red} 35%, transparent); }
`
