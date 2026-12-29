import styled, { keyframes } from 'styled-components'
import { Card } from '../components/ui/Card.jsx'
import { EmptyState } from '../components/ui/text.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Layout = styled.div`
  display: grid; grid-template-columns: 236px minmax(0, 1fr);
  gap: 20px; align-items: start;
  @media (max-width: 900px) { grid-template-columns: minmax(0, 1fr); gap: 14px; }`

export const Content = styled.div`
  display: grid; gap: 22px; min-width: 0;
  & [id] { scroll-margin-top: calc(var(--header-h, 72px) + 16px); }
  @media (max-width: 900px) {
    & [id] { scroll-margin-top: calc(var(--header-h, 72px) + 72px); } }`

export const SummaryBlock = styled.div`display: grid; gap: 22px;`

export const Overview = styled.section`
  display: grid; grid-template-columns: 1.15fr 1fr; gap: 18px; align-items: start;
  @media (max-width: 900px) { grid-template-columns: 1fr; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }`

export const Empty = styled(EmptyState).attrs({ as: 'p' })``

