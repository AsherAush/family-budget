import styled, { keyframes } from 'styled-components'
/** App main column. */
export const Main = styled.main`
  max-width: 1240px; margin: 0 auto; padding: 28px 20px 64px;
  display: grid; gap: 22px;
  &:focus { outline: none; }
  @media (max-width: 820px) { padding: 18px 14px 112px; }
`
/** Skip-to-content link: off-screen until keyboard focus lands on it. */
export const SkipLink = styled.a`
  position: fixed; top: 12px; inset-inline-start: 12px; z-index: 100;
  padding: 10px 18px; border-radius: 99px; font-weight: 700;
  background: ${({ theme }) => theme.accentStrong}; color: #fff;
  text-decoration: none; transform: translateY(-300%);
  transition: transform .15s ease;
  &:focus-visible { transform: none; }`
export const PageStack = styled.div`display: grid; gap: 22px;`
const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`
/** Reveal-on-mount wrapper; $delay seconds for stagger. */
export const Reveal = styled.div`
  animation: ${revealUp} .25s ease both;
  animation-delay: ${({$delay})=>$delay||0}s;`
const pageEnter = keyframes`from { opacity: 0; } to { opacity: 1; }`
export const PageEnter = styled.div`animation: ${pageEnter} .2s ease both;`
