import styled, { css, keyframes } from 'styled-components'
import { Chip } from '../../components/ui/Chip.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Chips = styled.div`
  display: flex; gap: 10px; flex-wrap: wrap;
  animation: ${revealUp} .25s ease both;
`
export const HomeChip = styled(Chip)`
  padding: 9px 16px; border-radius: 99px; font-weight: 600; font-size: 14px;
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  color: ${({theme})=>theme.text};
  &:hover { background: ${({theme})=>theme.hover}; }
  ${({$tone, theme}) => $tone === 'good' && css`
    border-color: color-mix(in srgb, ${theme.green} 45%, transparent);
    color: ${theme.green};`}
  ${({$tone, theme}) => $tone === 'bad' && css`
    border-color: color-mix(in srgb, ${theme.red} 45%, transparent);
    color: ${theme.red};`}
`
