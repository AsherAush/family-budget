import styled, { css, keyframes } from 'styled-components'
import { Card } from '../components/ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }
`
export const Center = styled.div`
  text-align: center;
  ${({$mt}) => $mt && css`margin-top: ${$mt}px;`}
`
