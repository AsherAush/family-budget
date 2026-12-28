import styled, { keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Minis = styled.div`
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px;
  @media (max-width: 820px) { gap: 9px; }
`
export const Mini = styled(Button)`
  display: grid; gap: 5px; justify-items: center; text-align: center;
  padding: 22px 12px; border-radius: ${({theme})=>theme.radius};
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  box-shadow: 0 1px 2px ${({theme})=>theme.shadow},
    0 1px 6px color-mix(in srgb, ${({theme})=>theme.shadow} 55%, transparent);
  transition: background .15s ease, box-shadow .15s ease;
  animation: ${revealUp} .25s ease both;
  &:hover {
    background: ${({theme})=>theme.rowHover};
    box-shadow: 0 2px 4px ${({theme})=>theme.shadow},
      0 6px 18px color-mix(in srgb, ${({theme})=>theme.shadow} 70%, transparent);
  }
  @media (max-width: 820px) { padding: 16px 6px; border-radius: 16px; }
`
export const MiniLabel = styled.span`
  color: ${({theme})=>theme.muted}; font-size: 14px; font-weight: 600;
  @media (max-width: 820px) { font-size: 13px; }
`
export const MiniValue = styled.strong`
  font-size: 28px; font-weight: 700; line-height: 1.35;
  color: ${({theme, $tone}) =>
    $tone === 'income' ? theme.green : $tone === 'expense' ? theme.red : theme.blue};
  @media (max-width: 820px) { font-size: 20px; }
`
