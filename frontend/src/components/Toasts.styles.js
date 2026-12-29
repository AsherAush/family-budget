import styled, { css, keyframes } from 'styled-components'

const toastIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: none; }`

export const ToastsWrap = styled.div`
  position: fixed; bottom: 22px; inset-inline-start: 22px;
  z-index: ${({ theme }) => theme.zIndex.toast};
  display: grid; gap: 10px; max-width: min(440px, calc(100vw - 44px));
  @media ${({ theme }) => theme.media.md} {
    bottom: calc(96px + env(safe-area-inset-bottom));
    inset-inline: 14px; max-width: none;
  }
`
export const Toast = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  padding: 6px 8px 6px 14px; border-radius: ${({ theme }) => theme.radii.md};
  font-weight: 600; min-height: 52px;
  background: ${({ theme }) => theme.text}; color: ${({ theme }) => theme.bg};
  box-shadow: ${({ theme }) => theme.shadowMd};
  animation: ${toastIn} ${({ theme }) => theme.motion.base}
    ${({ theme }) => theme.motion.easeOut} both;
  .icon { margin: 0; flex: none; }
  ${({ $kind, theme }) => $kind === 'error' && css`
    background: ${theme.errorStrong}; color: ${theme.onAccent};`}
  ${({ $kind, theme }) => $kind === 'info' && css`
    background: ${theme.accentStrong}; color: ${theme.onAccent};`}
`
export const ToastText = styled.span`
  flex: 1; min-width: 0; overflow-wrap: anywhere; line-height: 1.45;
`
export const ToastAction = styled.button`
  flex: none; min-height: 40px; padding: 8px 16px;
  border: 1px solid currentColor; border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent; color: inherit; font-weight: 800; cursor: pointer;
  &:hover:not(:disabled) { background: color-mix(in srgb, currentColor 16%, transparent); }
  &:disabled { opacity: .65; cursor: wait; }
`
export const ToastClose = styled.button`
  flex: none; width: 40px; height: 40px; padding: 0;
  display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: 50%;
  background: transparent; color: inherit; cursor: pointer; opacity: .85;
  .icon { margin: 0; }
  &:hover { opacity: 1; background: color-mix(in srgb, currentColor 16%, transparent); }
`
