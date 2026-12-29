import styled from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

export const StatusLine = styled.p`
  display: flex; align-items: center; flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.muted};
`
export const Row = styled(Button)`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  width: 100%; min-height: 52px; text-align: start;
  background: transparent; border: none;
  padding: ${({ theme }) => theme.spacing[2]};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.body.size};
  .icon { margin-inline-end: 0; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.rowHover}; }
  @media ${({ theme }) => theme.media.sm} { flex-wrap: wrap; }
`
export const GoalIcon = styled.span`
  flex: none; display: grid; place-items: center;
  width: 40px; height: 40px; border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ theme }) => theme.accent};
  background: ${({ theme }) => theme.accentSoft};
`
export const Meta = styled.span`min-width: 0; display: grid; gap: 2px;`
export const Name = styled.strong`
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
`
export const Sub = styled.small`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
`
export const TrackWrap = styled.span`flex: 1; min-width: 80px;`
export const Percent = styled.strong`
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $done }) => ($done ? theme.income : theme.text)};
`
