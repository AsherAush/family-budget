import styled, { css } from 'styled-components'

export const Row = styled.tr`
  cursor: pointer; transition: background .12s ease;
  &:hover { background: ${({ theme }) => theme.rowHover}; }
  ${({ $open, theme }) => $open && css`background: ${theme.accentSoft};`}
  &:hover td:last-child { color: ${({ theme }) => theme.accent}; }`

export const AmtCell = styled.td`
  text-align: left; font-weight: 700; white-space: nowrap;
  font-variant-numeric: tabular-nums;
  ${({ $zero, theme }) => $zero && css`color: ${theme.muted}; font-weight: 400;`}`

export const PlusCell = styled.td`
  width: 30px; text-align: center; color: ${({ theme }) => theme.muted};
  font-size: 19px; font-weight: 600;`

export const ToggleButton = styled.button`
  display: inline-flex; padding: 5px; border: none; border-radius: 8px;
  background: transparent; color: inherit; cursor: pointer;
  &:hover { color: ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.accentSoft}; }
  .icon { margin-inline-end: 0; }`
export const InlineCell = styled.td`
  background: ${({ theme }) => theme.rowHover};`
