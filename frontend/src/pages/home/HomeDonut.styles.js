import styled, { keyframes } from 'styled-components'
import { Card } from '../../components/ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  /* home donut is smaller than the default 190px DonutChart svg */
  & > div > svg { width: 160px; height: 160px; }
  @media (max-width: 820px) { padding: 19px; }
`
export const PanelHead = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; flex-wrap: wrap;
`
export const PanelTitle = styled.h2`margin: 0;`
