import styled, { keyframes } from 'styled-components'

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`

/** Constant layer for the whole tour (never swaps in/out per step
    — that swap was a visible flash). Blocks clicks/scroll to the
    app; dimming is the spotlight's shadow (welcome step gets an
    inline overlay background from GuidedTour). */
export const TourBackdrop = styled.div`
  position: fixed; inset: 0;
  z-index: ${({ theme }) => theme.zIndex.dialog + 50};
  background: ${({ theme, $dim }) => ($dim ? theme.overlay : 'transparent')};
  animation: ${fadeIn} ${({ theme }) => theme.motion.base} ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
`

/** Highlight ring around the target. Moves smoothly between steps
    (short positional transition); the card itself stays anchored. */
export const Spotlight = styled.div`
  position: fixed; pointer-events: none;
  border: 2px solid ${({ theme }) => theme.accent};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: 0 0 0 9999px ${({ theme }) => theme.overlay};
  transition: top ${({ theme }) => theme.motion.base} ease,
    left ${({ theme }) => theme.motion.base} ease,
    width ${({ theme }) => theme.motion.base} ease,
    height ${({ theme }) => theme.motion.base} ease;
  animation: ${fadeIn} ${({ theme }) => theme.motion.base} ease both;
  @media (prefers-reduced-motion: reduce) {
    animation: none; transition: none;
  }
`

/** Anchored card: bottom-center (top-center only when the target
    sits low). Fixed anchor = no per-step position jump, and it is
    always visible/clickable so the tour cannot get stuck. */
export const TourCard = styled.div`
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  width: min(440px, calc(100vw - 24px));
  max-height: calc(100dvh - 32px);
  overflow-y: auto;
  background: ${({ theme }) => theme.panel};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadowLg};
  padding: ${({ theme }) => theme.spacing[5]};
  text-align: right;
  animation: ${fadeIn} ${({ theme }) => theme.motion.base} ease both;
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
