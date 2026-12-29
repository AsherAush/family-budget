import styled, { css } from 'styled-components'
import { Card } from './ui/Card.jsx'

export const Nav = styled(Card).attrs({ as: 'nav' })`
  position: sticky; top: calc(var(--header-h, 72px) + 16px);
  max-height: calc(100vh - var(--header-h, 72px) - 32px); overflow-y: auto;
  display: grid; gap: 2px; scrollbar-width: thin;
  @media ${({ theme }) => theme.media.monthly} {
    top: calc(var(--header-h, 72px) + 8px); z-index: 15;
    display: flex; overflow-x: auto; overflow-y: hidden; max-height: none;
    padding: 8px; gap: 6px; scrollbar-width: none; border-radius: 16px;
    &::-webkit-scrollbar { display: none; } }`

export const Group = styled.div`
  color: ${({ theme }) => theme.muted}; font-size: 12px; font-weight: 700;
  padding: 12px 12px 4px;
  @media ${({ theme }) => theme.media.monthly} { display: none; }`

export const Item = styled.button`
  display: flex; align-items: center; gap: 8px; width: 100%; text-align: right;
  background: transparent; border: none; border-radius: 12px; cursor: pointer;
  min-height: 40px; padding: 8px 12px; font-size: 15px; font-weight: 500; line-height: 1.45;
  color: ${({ theme }) => theme.text};
  transition: background .15s ease, color .15s ease;
  & .icon { margin-inline-end: 0; }
  @media ${({ theme }) => theme.media.monthly} {
    width: auto; flex: none; padding: 7px 14px; border-radius: 99px;
    background: ${({ theme }) => theme.tabsBg}; font-size: 14px; }
  &:hover { background: ${({ theme }) => theme.hover}; }
  ${({ $active, theme }) => $active && css`
    background: ${theme.accentSoft}; color: ${theme.accentText}; font-weight: 700;`}`

export const ItemIcon = styled.span`
  flex: none; font-size: 16px; line-height: 1.3; display: inline-flex;
  color: ${({ $color, $active, theme }) =>
    $active ? theme.accent : ($color || 'inherit')};
  & .icon { width: 18px; height: 18px; }`

export const ItemLabel = styled.span`
  flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;`

export const ItemTotal = styled.span`
  font-size: 12px; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: ${({ $active, theme }) => ($active ? theme.accent : theme.muted)};
  @media ${({ theme }) => theme.media.monthly} { font-size: 12px; }`
