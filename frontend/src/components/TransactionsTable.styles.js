import styled, { keyframes } from 'styled-components'
import { Card } from './ui/Card.jsx'
import { EmptyState } from './ui/text.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }`

export const PanelHead = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; flex-wrap: wrap;`

export const Title = styled.h2`margin: 0;`

export const TableScroll = styled.div`overflow-x: auto;`

export const TxTable = styled.table`
  & th { text-align: right; color: ${({ theme }) => theme.muted}; font-size: 13px;
    font-weight: 600; padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.border}; }
  & td { padding: 10px; border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; }
  & tbody tr:hover td { background: ${({ theme }) => theme.rowHover}; }`

export const Empty = styled(EmptyState).attrs({ as: 'p' })``
