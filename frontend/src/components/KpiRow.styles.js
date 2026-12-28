import styled from 'styled-components'
import { Card } from './ui/Card.jsx'

export const Kpis = styled.section`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px;`

const toneColor = (theme, $tone) => ({
  income: theme.green, expense: theme.red, saving: theme.blue,
  rate: theme.amber, negative: theme.red,
}[$tone] || 'inherit')

export const Kpi = styled(Card)`
  display: grid; gap: 6px;
  & > span { color: ${({ theme }) => theme.muted}; font-size: 14px; font-weight: 600; }
  & > strong { font-size: 28px; font-weight: 700; line-height: 1.35;
    color: ${({ theme, $tone }) => toneColor(theme, $tone)}; }
  @media (max-width: 640px) { & > strong { font-size: 23px; } }`
