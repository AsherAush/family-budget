import styled, { keyframes } from 'styled-components'

const pageEnter = keyframes`from { opacity: 0; } to { opacity: 1; }`

export const PageEnter = styled.div`
  animation: ${pageEnter} .2s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }`
