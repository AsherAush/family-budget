import styled, { css } from 'styled-components'

/* Information surface, not a button: no hover/press affordance. */
export const Hero = styled.section`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  justify-items: center; text-align: center;
  padding: ${({ theme }) => theme.spacing[8]} ${({ theme }) => theme.spacing[6]};
  border-radius: ${({ theme }) => theme.radii.xl};
  /* heroBg token: saturated gradient in light, restrained in dark. */
  background: ${({ theme }) => theme.heroBg};
  color: ${({ theme }) => theme.onAccent}; width: 100%;
  box-shadow: ${({ theme }) => theme.shadowSm},
    0 4px 16px color-mix(in srgb, ${({ theme }) => theme.accent} 28%, transparent);
  @media ${({ theme }) => theme.media.md} {
    padding: ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[5]};
  }
`
export const HeroLabel = styled.span`
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.h3.size}; font-weight: 600; opacity: .92;
  .icon { margin-inline-end: 0; }
`
export const HeroAmount = styled.strong`
  font-size: 56px; font-weight: 800; line-height: 1.2;
  font-variant-numeric: tabular-nums; overflow-wrap: anywhere;
  ${({ $neg, theme }) => $neg && css`color: ${theme.onAccentNegative};`}
  @media ${({ theme }) => theme.media.md} { font-size: 44px; }
`
export const HeroSub = styled.span`
  opacity: .95; font-size: ${({ theme }) => theme.typography.body.size};
  max-width: 520px;
`
export const HeroMeta = styled.p`
  display: flex; flex-wrap: wrap; justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.bodySm.size}; opacity: .88;
  font-variant-numeric: tabular-nums;
`
