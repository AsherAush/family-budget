import styled, { css } from 'styled-components'
import { Button } from './ui/Button.jsx'

export const Nav = styled.nav`
  position: relative; display: flex; gap: 2px; justify-self: center;
  background: ${({theme})=>theme.tabsBg}; border: none; padding: 4px;
  border-radius: 99px; max-width: 100%; overflow-x: auto; scrollbar-width: none;
  &::-webkit-scrollbar { display: none; }
  @media (max-width: 820px) { display: none; }
`
export const NavPill = styled.span`
  position: absolute; top: 4px; bottom: 4px; left: 0; border-radius: 99px;
  background: ${({theme})=>theme.accentSoft};
  transform: translateX(${({$left})=>$left}px); width: ${({$width})=>$width}px;
  transition: transform .22s ease, width .22s ease;
`
export const NavItem = styled(Button)`
  position: relative; z-index: 1; border: none; background: transparent;
  color: ${({theme})=>theme.muted}; font-weight: 600; font-size: 15px;
  padding: 8px 18px; border-radius: 99px; white-space: nowrap;
  transition: color .15s ease;
  .icon { width: 18px; height: 18px; }
  &:hover { background: transparent; color: ${({theme})=>theme.text}; }
  ${({$active, theme}) => $active && css`
    color: ${theme.accent};
    &:hover { color: ${theme.accent}; }`}
`
export const BottomNav = styled.nav`
  display: none;
  @media (max-width: 820px) {
    display: flex; position: fixed; bottom: 0; inset-inline: 0; z-index: ${({theme})=>theme.zIndex.nav};
    background: ${({theme})=>theme.topbar}; backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-top: 1px solid ${({theme})=>theme.border};
    padding: 6px 4px calc(6px + env(safe-area-inset-bottom));
  }
`
export const BottomNavItem = styled(Button)`
  flex: 1; display: grid; gap: 2px; justify-items: center;
  background: transparent; border: none; border-radius: 14px;
  padding: 7px 2px; color: ${({theme})=>theme.muted}; min-width: 0;
  .icon { margin-inline-end: 0; }
  &:hover { background: transparent; }
  ${({$active, theme}) => $active && css`
    color: ${theme.accent}; background: transparent;
    &:hover { background: transparent; }`}
`
export const BottomNavIcon = styled.span`
  font-size: 21px; line-height: 1.3;
  .icon { width: 22px; height: 22px; }
`
export const BottomNavLabel = styled.span`
  font-size: 10.5px; font-weight: 600; white-space: nowrap;
`
