import styled, { css } from 'styled-components'
import { rowEnter } from '../ui/layout.js'
import { Button } from '../ui/Button.jsx'

export const Card = styled.article`
  animation: ${rowEnter} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easeOut} both;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel2};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[5]};
  display: flex; flex-direction: column; gap: ${({ theme }) => theme.spacing[4]};
  transition: border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    box-shadow ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover { box-shadow: ${({ theme }) => theme.shadowSm}; }
  ${({ $done, theme }) => $done && css`
    border-color: color-mix(in srgb, ${theme.income} 45%, transparent);`}
`
export const Head = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[4]};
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
  transition: stroke-dashoffset ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut};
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
  margin: 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
  strong { color: ${({ theme }) => theme.text}; }
`
export const Remaining = styled.p`
  margin: 6px 0 0; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  color: ${({ theme, $done }) => ($done ? theme.income : theme.text)};
  font-variant-numeric: tabular-nums;
`
export const SubNote = styled.p`
  margin: 2px 0 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.caption.size};
  font-variant-numeric: tabular-nums;
`
export const CardActions = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[1]}; align-self: start;
`
export const IconButton = styled(Button)`
  min-width: 44px; min-height: 44px; padding: 8px 12px;
  color: ${({ theme }) => theme.muted};
  &:hover:not(:disabled) { color: ${({ theme }) => theme.text}; }
`
export const Actions = styled.form`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; align-items: end;
  > :first-child { flex: 1; min-width: 0; }
  button { min-height: 44px; white-space: nowrap; }
`
