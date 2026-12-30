import styled from 'styled-components'
import { Button } from './ui/Button.jsx'

/** Fixed top banner so a pending approval is impossible to miss. */
export const Banner = styled.div`
  position: fixed; z-index: 89;
  top: 14px; inset-inline: 22px;
  max-width: 640px; margin-inline: auto;
  display: flex; align-items: center; gap: 12px;
  padding: 12px 16px; border-radius: 14px; font-weight: 600;
  color: ${({ theme }) => theme.text};
  background: color-mix(in srgb, ${({ theme }) => theme.accent} 12%, ${({ theme }) => theme.panel});
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.accent} 45%, transparent);
  box-shadow: 0 6px 24px ${({ theme }) => theme.shadow};
  @media ${({ theme }) => theme.media.md} { inset-inline: 14px; }
`
export const BannerText = styled.span`flex: 1; line-height: 1.5;`
export const CountBadge = styled.span`
  flex: none; min-width: 26px; height: 26px; padding: 0 7px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 999px; font-size: 14px; font-weight: 800;
  color: ${({ theme }) => theme.onAccent || '#fff'};
  background: ${({ theme }) => theme.accent};
`
export const GoButton = styled(Button)`
  flex: none; min-height: 40px; padding: 0 14px; border-radius: 999px;
`
