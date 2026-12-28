import styled, { css, keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Actions = styled.div`
  display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px;
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { grid-template-columns: repeat(2, 1fr); }
`
const actionStyles = css`
  display: flex; align-items: center; justify-content: center; gap: 9px;
  padding: 16px 10px; border-radius: 16px; font-weight: 600; font-size: 15px;
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  cursor: pointer; text-align: center;
  transition: background .15s ease, border-color .15s ease,
    transform .15s ease, box-shadow .15s ease;
  .icon { width: 20px; height: 20px; margin-inline-end: 0; }
  &:hover {
    background: ${({theme})=>theme.hover}; transform: translateY(-1px);
    box-shadow: 0 4px 14px ${({theme})=>theme.shadow};
  }
`
export const Action = styled(Button)`
  ${actionStyles}
  ${({$primary, theme}) => $primary && css`
    background: ${theme.accentStrong}; border-color: ${theme.accentStrong}; color: #fff;
    &:hover { background: color-mix(in srgb, ${theme.accentStrong} 88%, #000);
      border-color: color-mix(in srgb, ${theme.accentStrong} 88%, #000); }`}
`
export const UploadAction = styled.label`
  ${actionStyles}
  /* Ring when the visually-hidden file input inside takes keyboard focus. */
  &:focus-within { outline: 2px solid ${({theme})=>theme.accent}; outline-offset: 2px; }
  ${({$busy}) => $busy && css`opacity: .6; pointer-events: none;`}
`
export const ActionIcon = styled.span`font-size: 19px; line-height: 1.2; display: inline-flex;`
