import styled, { css } from 'styled-components'
import { Button } from './Button.jsx'

/** Filter/suggestion chip. $active = selected; $dashed = suggestion style.
    Pair with aria-pressed when it toggles a filter. */
export const Chip = styled(Button)`
  padding: 8px 16px; min-height: 38px;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  ${({ $dashed }) => $dashed && css`
    border-style: dashed; background: transparent; padding: 6px 14px;
    &:hover:not(:disabled) {
      color: ${({ theme }) => theme.accentText};
      border-color: ${({ theme }) => theme.accentText};
      background: ${({ theme }) => theme.accentSoft};
    }`}
  ${({ $active }) => $active && css`
    color: ${({ theme }) => theme.onAccent};
    border-color: ${({ theme }) => theme.accentStrong};
    background: ${({ theme }) => theme.accentStrong};
    &:hover:not(:disabled) {
      background: color-mix(in srgb, ${({ theme }) => theme.accentStrong} 88%, #000);
    }`}
`
export const ChipRow = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
`
export default Chip
