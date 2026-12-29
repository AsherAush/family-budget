import styled, { keyframes } from 'styled-components'

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`
const cardIn = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

/** Blocks clicks to the app while touring; the spotlight cut-out is
    drawn by Spotlight's huge shadow, so this layer stays transparent. */
export const TourBackdrop = styled.div`
  position: fixed; inset: 0;
  z-index: ${({ theme }) => theme.zIndex.dialog + 50};
  animation: ${fadeIn} ${({ theme }) => theme.motion.base} ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`

/** Highlight ring around the target; the 9999px shadow dims the rest
    of the screen (theme overlay token, correct in light and dark). */
export const Spotlight = styled.div`
  position: fixed; pointer-events: none;
  border: 2px solid ${({ theme }) => theme.accent};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: 0 0 0 9999px ${({ theme }) => theme.overlay};
  transition: top ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easing},
    left ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easing},
    width ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easing},
    height ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easing};
  @media (prefers-reduced-motion: reduce) { transition: none; }
`

/** Full-screen dim for the target-less welcome step. */
export const Dim = styled.div`
  position: fixed; inset: 0;
  background: ${({ theme }) => theme.overlay};
`

export const TourCard = styled.div`
  position: fixed;
  width: min(360px, calc(100vw - 24px));
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  background: ${({ theme }) => theme.panel};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadowLg};
  padding: ${({ theme }) => theme.spacing[5]};
  text-align: right;
  animation: ${cardIn} ${({ theme }) => theme.motion.base}
    ${({ theme }) => theme.motion.easeOut} both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
  h2 {
    margin: 0 0 ${({ theme }) => theme.spacing[2]};
    font-size: ${({ theme }) => theme.typography.h2.size};
    font-weight: ${({ theme }) => theme.typography.h2.weight};
    line-height: ${({ theme }) => theme.typography.h2.lineHeight};
  }
  p {
    margin: 0;
    color: ${({ theme }) => theme.muted};
    font-size: ${({ theme }) => theme.typography.bodySm.size};
    line-height: ${({ theme }) => theme.typography.bodySm.lineHeight};
  }
`

export const CardFoot = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-top: ${({ theme }) => theme.spacing[5]};
`

export const FootButtons = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
`

export const Dots = styled.div`
  display: flex; align-items: center; gap: 6px;
  flex-wrap: wrap;
`

export const Dot = styled.span`
  width: ${({ $active }) => ($active ? '18px' : '7px')};
  height: 7px; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme, $active }) => ($active ? theme.accent : theme.track)};
  transition: width ${({ theme }) => theme.motion.base} ease,
    background ${({ theme }) => theme.motion.base} ease;
  @media (prefers-reduced-motion: reduce) { transition: none; }
`

export const StepCount = styled.span`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: ${({ theme }) => theme.typography.label.weight};
  white-space: nowrap;
`
