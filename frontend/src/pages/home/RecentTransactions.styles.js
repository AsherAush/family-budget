import styled, { keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }
`
export const PanelHead = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; flex-wrap: wrap;
`
export const PanelTitle = styled.h2`margin: 0;`
export const Item = styled(Button)`
  display: flex; align-items: center; gap: 13px; width: 100%; text-align: right;
  background: transparent; border: none;
  border-bottom: 1px solid ${({theme})=>theme.rowBorder};
  padding: 12px 8px; border-radius: 0;
  .icon { margin-inline-end: 0; }
  &:hover { background: ${({theme})=>theme.rowHover}; }
`
export const List = styled.ul`
  list-style: none; padding: 0; display: grid;
  li:last-child ${Item} { border-bottom: none; }
`
export const RecentIcon = styled.span`
  font-size: 21px; flex: none; line-height: 1.3; display: inline-flex;
  .icon { width: 22px; height: 22px; }
`
export const RecentName = styled.span`
  flex: 1; display: grid; gap: 1px; font-weight: 600; min-width: 0;
`
export const RecentMeta = styled.small`
  font-weight: 400; color: ${({theme})=>theme.muted};
`
export const Amount = styled.strong`
  font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: ${({theme, $type}) =>
    $type === 'income' ? theme.green : $type === 'saving' ? theme.blue : theme.red};
`
