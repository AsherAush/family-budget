import styled, { css, keyframes } from 'styled-components'
import { Button } from './ui/Button.jsx'

const toastIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }`

export const ToastsWrap = styled.div`
  position: fixed; bottom: 22px; inset-inline-start: 22px; z-index: 80;
  display: grid; gap: 10px; max-width: min(420px, calc(100vw - 44px));
  @media (max-width: 820px) { bottom: 96px; inset-inline: 14px; max-width: none; }
`
export const Toast = styled(Button)`
  text-align: right; padding: 14px 18px; border-radius: 12px; font-weight: 600;
  background: ${({theme})=>theme.text}; color: ${({theme})=>theme.bg};
  border: none; box-shadow: 0 3px 10px rgba(0,0,0,.28);
  animation: ${toastIn} .22s ease both;
  &:hover { background: ${({theme})=>theme.text}; }
  ${({$kind, theme}) => $kind === 'error' && css`
    background: ${theme.redStrong}; color: #fff;
    &:hover { background: ${theme.redStrong}; }`}
  ${({$kind, theme}) => $kind === 'info' && css`
    background: ${theme.accentStrong}; color: #fff;
    &:hover { background: ${theme.accentStrong}; }`}
`
