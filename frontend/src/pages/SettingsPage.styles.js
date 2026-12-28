import styled, { css, keyframes } from 'styled-components'
import { Button } from '../components/ui/Button.jsx'
import { Card } from '../components/ui/Card.jsx'
import { PageStack } from '../components/ui/layout.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const SettingsStack = styled(PageStack)`
  max-width: 860px; margin: 0 auto; width: 100%;
`
export const Panel = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (max-width: 820px) { padding: 19px; }
`
export const AboutPanel = styled(Panel)`p { line-height: 1.8; }`
export const ThemeGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px;
`
export const ThemeCard = styled(Button)`
  display: grid; gap: 9px; justify-items: center; text-align: center;
  padding: 18px 12px; border-radius: 18px; font-weight: 600;
  background: ${({theme})=>theme.panel}; border: 2px solid ${({theme})=>theme.border};
  transition: background .15s ease, border-color .15s ease,
    transform .15s ease, box-shadow .15s ease;
  .icon { margin-inline-end: 0; }
  &:hover {
    background: ${({theme})=>theme.rowHover}; transform: translateY(-2px);
    box-shadow: 0 6px 18px ${({theme})=>theme.shadow};
  }
  strong { color: ${({theme})=>theme.accent}; font-size: 13px; }
  ${({$active, theme}) => $active && css`border-color: ${theme.accent};`}
`
export const ThemeSwatch = styled.span`
  width: 52px; height: 52px; border-radius: 14px;
  border: 1px solid ${({theme})=>theme.border};
  background: ${({$color})=>$color};
`
export const ShortcutList = styled.ul`
  list-style: none; padding: 0; display: grid; gap: 10px;
  color: ${({theme})=>theme.muted};
`
export const Kbd = styled.kbd`
  display: inline-block; min-width: 30px; text-align: center; padding: 3px 8px;
  border-radius: 8px; background: ${({theme})=>theme.tabsBg};
  border: 1px solid ${({theme})=>theme.border}; border-bottom-width: 3px;
  color: ${({theme})=>theme.text}; font-family: inherit; font-weight: 700;
  margin-inline-end: 6px;
`
