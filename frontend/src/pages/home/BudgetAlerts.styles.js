import styled, { css, keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'
import { Card } from '../../components/ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }
`
export const Title = styled.h3`margin-bottom: 12px;`
export const List = styled.ul`
  list-style: none; padding: 0; display: grid; gap: 4px;
`
export const Alert = styled(Button)`
  display: flex; align-items: center; gap: 14px; width: 100%; text-align: right;
  background: transparent; border: none; padding: 9px 8px;
  border-radius: 12px; font-size: 15px;
  .icon { margin-inline-end: 0; }
  &:hover { background: ${({theme})=>theme.rowHover}; }
`
export const TrackWrap = styled.span`flex: 1; min-width: 90px;`
export const Percent = styled.strong`
  ${({$over, theme}) => $over && css`color: ${theme.red};`}
`
