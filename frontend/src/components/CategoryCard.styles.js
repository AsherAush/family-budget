import styled, { keyframes } from 'styled-components'
import { Card } from './ui/Card.jsx'
import { Input } from './ui/fields.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Root = styled(Card)`
  overflow: hidden; animation: ${revealUp} .25s ease both;`

export const Header = styled.header`
  display: flex; align-items: center; gap: 11px; padding: 16px 20px;
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};`

export const CatIcon = styled.span`
  font-size: 19px; line-height: 1.3; width: 38px; height: 38px; flex: none;
  display: grid; place-items: center; border-radius: 12px;
  color: ${({ $color, theme }) => $color || theme.accent};
  background: color-mix(in srgb,
    ${({ $color, theme }) => $color || theme.accent} 13%,
    ${({ theme }) => theme.panel});
  & svg, & .icon { width: 20px; height: 20px; }`

export const Title = styled.h3`flex: 1;`

export const Total = styled.strong`
  font-size: 18px;
  color: ${({ theme, $muted }) => ($muted ? theme.muted : theme.text)};`

/* td padding/border for every subcategory + inline-add row in the card */
export const Table = styled.table`
  & td { padding: 11px 20px;
    border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; }`

export const Footer = styled.footer`padding: 12px 16px;`

export const NewSubInput = styled(Input)`
  width: 100%; border-style: dashed; background: transparent;
  &::placeholder { color: ${({ theme }) => theme.muted}; }`
