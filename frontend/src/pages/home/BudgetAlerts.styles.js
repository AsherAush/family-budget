import styled, { css } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

export const StatusLine = styled.p`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  color: ${({ theme, $alert }) => ($alert ? theme.warning : theme.muted)};
  font-weight: ${({ $alert }) => ($alert ? 600 : 400)};
  .icon { margin-inline-end: 0; flex: none; }
`
export const List = styled.ul`
  list-style: none; padding: 0; display: grid; gap: ${({ theme }) => theme.spacing[1]};
`
export const Alert = styled(Button)`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  width: 100%; min-height: 48px; text-align: start;
  background: transparent; border: none;
  padding: ${({ theme }) => theme.spacing[2]};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.body.size};
  .icon { margin-inline-end: 0; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.rowHover}; }
  @media ${({ theme }) => theme.media.sm} { flex-wrap: wrap; }
`
export const AlertName = styled.span`
  display: grid; gap: 1px; min-width: 0;
  small {
    color: ${({ theme }) => theme.muted};
    font-size: ${({ theme }) => theme.typography.bodySm.size};
    font-variant-numeric: tabular-nums;
  }
`
export const TrackWrap = styled.span`flex: 1; min-width: 90px;`
export const Percent = styled.strong`
  font-variant-numeric: tabular-nums;
  ${({ $over, theme }) => $over && css`color: ${theme.expense};`}
`
