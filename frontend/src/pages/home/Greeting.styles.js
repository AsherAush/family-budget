import styled, { keyframes } from 'styled-components'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Wrap = styled.div`animation: ${revealUp} .25s ease both;`
export const Title = styled.h2`
  font-size: 32px; font-weight: 700; margin: 0 0 4px;
  color: ${({theme})=>theme.text};
  @media ${({ theme }) => theme.media.md} { font-size: 27px; }
`
export const Sub = styled.p`font-size: 15px; color: ${({theme})=>theme.muted};`
