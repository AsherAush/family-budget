import styled from 'styled-components'
import { Button } from './ui/Button.jsx'

/** Fixed so an action error is visible even far down a long page. */
export const Banner = styled.div`
  position: fixed; z-index: 90;
  bottom: 24px; inset-inline: 22px;
  max-width: 640px; margin-inline: auto;
  display: flex; align-items: center; gap: 12px;
  padding: 13px 16px; border-radius: 14px; font-weight: 600;
  color: ${({ theme }) => theme.red};
  background: color-mix(in srgb, ${({ theme }) => theme.red} 9%, ${({ theme }) => theme.panel});
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.red} 40%, transparent);
  box-shadow: 0 6px 24px ${({ theme }) => theme.shadow};
  @media ${({ theme }) => theme.media.md} { bottom: calc(96px + env(safe-area-inset-bottom)); inset-inline: 14px; }
`
export const BannerText = styled.span`flex: 1; line-height: 1.5;`
export const DismissButton = styled(Button)`
  flex: none; width: 40px; height: 40px; padding: 0; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center;
  color: ${({ theme }) => theme.red}; background: transparent; border-color: transparent;
  .icon { margin-inline-end: 0; }
`
