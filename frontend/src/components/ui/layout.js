import styled, { keyframes } from 'styled-components'

/** App main column, inside the shell's content column. Bottom
    padding clears the mobile bottom nav + safe area. */
export const Main = styled.main`
  width: 100%; max-width: 1180px; margin: 0 auto;
  padding: 24px ${({ theme }) => theme.spacing[5]} 56px;
  display: grid; gap: 22px;
  &:focus { outline: none; }
  @media ${({ theme }) => theme.media.md} {
    padding: 16px 14px calc(104px + env(safe-area-inset-bottom));
  }
`
/** One-line period-scope statement under the top-bar title, e.g.
    "הניצול מחושב לפי דצמבר 2026" / "ללא תלות בחודש הנצפה". */
export const PageContext = styled.p`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  margin-top: -12px;
`
/** Skip-to-content link: off-screen until keyboard focus lands on it. */
export const SkipLink = styled.a`
  position: fixed; top: ${({ theme }) => theme.spacing[3]};
  inset-inline-start: ${({ theme }) => theme.spacing[3]};
  z-index: ${({ theme }) => theme.zIndex.skipLink};
  padding: 10px 18px; border-radius: ${({ theme }) => theme.radii.pill};
  font-weight: 700;
  background: ${({ theme }) => theme.accentStrong};
  color: ${({ theme }) => theme.onAccent};
  text-decoration: none; transform: translateY(-300%);
  transition: transform ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:focus-visible { transform: none; }`
export const PageStack = styled.div`display: grid; gap: 22px;`
/** Subtle mount fade for list rows/cards (opacity only, no delay,
    never blocks the action that created the row). */
export const rowEnter = keyframes`from { opacity: 0; } to { opacity: 1; }`
const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`
/** Reveal-on-mount wrapper; $delay seconds for stagger. */
export const Reveal = styled.div`
  animation: ${revealUp} ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut} both;
  animation-delay: ${({ $delay }) => $delay || 0}s;`
const pageEnter = keyframes`from { opacity: 0; } to { opacity: 1; }`
export const PageEnter = styled.div`
  animation: ${pageEnter} ${({ theme }) => theme.motion.page} ${({ theme }) => theme.motion.easeOut} both;`
