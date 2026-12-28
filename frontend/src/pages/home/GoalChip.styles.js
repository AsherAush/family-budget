import styled, { keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  padding: 14px 18px;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`
export const Row = styled(Button)`
  display: flex; align-items: center; gap: 14px; width: 100%;
  text-align: right; background: transparent; border: none;
  padding: 4px 2px; border-radius: 12px; font-size: 15px;
  .icon { margin-inline-end: 0; }
  &:hover { background: transparent; }
`
export const GoalIcon = styled.span`
  flex: none; display: grid; place-items: center;
  width: 38px; height: 38px; border-radius: 12px;
  color: ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.accentSoft};
`
export const Meta = styled.span`min-width: 0; display: grid; gap: 2px;`
export const Name = styled.strong`
  font-size: 15.5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
`
export const Sub = styled.small`
  color: ${({ theme }) => theme.muted}; font-size: 13px;
  font-variant-numeric: tabular-nums;
`
export const TrackWrap = styled.span`flex: 1; min-width: 80px;`
export const Percent = styled.strong`
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $done }) => ($done ? theme.green : theme.text)};
`
