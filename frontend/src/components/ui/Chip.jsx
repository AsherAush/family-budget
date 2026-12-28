import styled, { css } from 'styled-components'
import { Button } from './Button.jsx'
/** Filter/suggestion chip. $active = selected; $dashed = suggestion style. */
export const Chip = styled(Button)`
  padding: 8px 16px; color: ${({theme})=>theme.muted}; font-size: 14px;
  ${({$dashed}) => $dashed && css`border-style: dashed; background: transparent;
    padding: 6px 14px; font-size: 13.5px;
    &:hover { color: ${({theme})=>theme.accent}; border-color: ${({theme})=>theme.accent};
      background: ${({theme})=>theme.accentSoft}; }`}
  ${({$active}) => $active && css`color: #fff; border-color: ${({theme})=>theme.accentStrong};
    background: ${({theme})=>theme.accentStrong};
    &:hover { background: color-mix(in srgb, ${({theme})=>theme.accentStrong} 88%, #000); }`}
`
export const ChipRow = styled.div`display: flex; gap: 6px; flex-wrap: wrap;`
export default Chip
