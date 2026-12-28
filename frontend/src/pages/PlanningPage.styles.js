import styled, { keyframes } from 'styled-components'
import { Card } from '../components/ui/Card.jsx'
import { Input } from '../components/ui/fields.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }
`
export const BudgetForm = styled.form`
  display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 14px;
`
export const CategoryWrap = styled.div`flex: 1 1 190px; max-width: 280px; min-width: 0;`
export const LimitInput = styled(Input)`width: 110px;`
