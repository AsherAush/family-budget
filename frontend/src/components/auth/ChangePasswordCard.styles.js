import styled, { keyframes } from 'styled-components'
import { Card } from '../ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`
export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media ${({ theme }) => theme.media.md} { padding: 19px; }
`
export const Form = styled.form`
  display: grid; gap: 14px; max-width: 420px; margin-top: 8px;
`
export const Actions = styled.div`display: flex; justify-content: flex-start;`
