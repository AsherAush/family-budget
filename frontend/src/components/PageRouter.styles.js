import styled, { keyframes } from 'styled-components'

const pageEnter = keyframes`
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }`

export const PageEnter = styled.div`
  animation: ${pageEnter} ${({ theme }) => theme.motion.page}
    ${({ theme }) => theme.motion.easeOut} both;
  @media (prefers-reduced-motion: reduce) { animation: none; }`

const spin = keyframes`to { transform: rotate(360deg); }`

/** Suspense fallback while a page chunk loads. */
export const LoadingWrap = styled.div`
  display: grid; justify-items: center; align-content: center; gap: 14px;
  min-height: 320px; padding: 48px 20px;`
export const Spinner = styled.span`
  width: 34px; height: 34px; border-radius: 50%;
  border: 3px solid ${({ theme }) => theme.accentSoft};
  border-top-color: ${({ theme }) => theme.accent};
  animation: ${spin} .8s linear infinite;
  @media (prefers-reduced-motion: reduce) { animation: none; }`
export const LoadingText = styled.p`
  color: ${({ theme }) => theme.muted}; font-weight: 600;`
