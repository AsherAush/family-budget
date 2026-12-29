import styled, { css, keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Hero = styled(Button)`
  display: grid; gap: 6px; justify-items: center; text-align: center;
  padding: 44px 28px; border-radius: 24px; border: none;
  /* heroBg token: saturated gradient in light, restrained in dark. */
  background: ${({ theme }) => theme.heroBg};
  color: ${({ theme }) => theme.onAccent}; width: 100%;
  box-shadow: ${({ theme }) => theme.shadowSm},
    0 4px 16px color-mix(in srgb, ${({ theme }) => theme.accent} 28%, transparent);
  transition: box-shadow ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  animation: ${revealUp} ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut} both;
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.heroBg};
    box-shadow: ${({ theme }) => theme.shadowMd},
      0 8px 24px color-mix(in srgb, ${({ theme }) => theme.accent} 34%, transparent);
  }
  @media ${({ theme }) => theme.media.md} {
    padding: 34px 20px; border-radius: ${({ theme }) => theme.radii.xl};
  }
`
export const HeroLabel = styled.span`font-size: 15px; font-weight: 600; opacity: .92;`
export const HeroAmount = styled.strong`
  font-size: 56px; font-weight: 700; line-height: 1.25;
  font-variant-numeric: tabular-nums;
  ${({ $neg, theme }) => $neg && css`color: ${theme.onAccentNegative};`}
  @media ${({ theme }) => theme.media.md} { font-size: 44px; }
`
export const HeroSub = styled.span`opacity: .92; font-size: 15px;`
