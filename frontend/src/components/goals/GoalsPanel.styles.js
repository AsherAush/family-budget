import styled, { keyframes } from 'styled-components'
import { Card } from '../ui/Card.jsx'
import { Input } from '../ui/fields.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
  @media (max-width: 820px) { padding: 19px; }
`
export const PanelTitle = styled.h2`margin: 0;`
export const Intro = styled.p`color: ${({ theme }) => theme.muted};`

export const Grid = styled.div`
  display: grid; gap: 14px; margin: 16px 0 4px;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  @media (max-width: 380px) { grid-template-columns: 1fr; }
`

export const GoalForm = styled.form`
  display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 16px;
`
export const NameInput = styled(Input)`flex: 1 1 170px; min-width: 0;`
export const AmountInput = styled(Input)`width: 128px;`
export const DateField = styled.label`
  display: flex; align-items: center; gap: 6px;
  color: ${({ theme }) => theme.muted}; font-size: 14px;
`
export const DateInput = styled(Input)`padding: 8px 10px;`
