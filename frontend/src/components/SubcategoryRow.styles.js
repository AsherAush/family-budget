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

/* The month's transactions inside the open cell, each deletable. */
export const TxList = styled.ul`
  list-style: none; margin: 0 0 10px; padding: 0;
  display: flex; flex-direction: column; gap: 2px;`

export const TxItem = styled.li`
  display: flex; align-items: center; gap: 10px;
  padding: 6px 8px; border-radius: 10px; font-size: 14px;
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.rowBorder};`

export const TxDate = styled.span`
  color: ${({ theme }) => theme.muted}; white-space: nowrap;
  font-variant-numeric: tabular-nums;`

export const TxNote = styled.span`
  flex: 1; min-width: 0; overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap;`

export const TxAmount = styled.strong`
  white-space: nowrap; font-variant-numeric: tabular-nums;`

export const DeleteButton = styled.button`
  display: inline-flex; padding: 5px; border: none; border-radius: 8px;
  background: transparent; color: ${({ theme }) => theme.muted};
  cursor: pointer; transition: color .12s ease, background .12s ease;
  &:hover:not(:disabled) { color: ${({ theme }) => theme.red};
    background: color-mix(in srgb, ${({ theme }) => theme.red} 10%, transparent); }
  &:disabled { opacity: .45; cursor: default; }
  .icon { margin-inline-end: 0; }`

export const EmptyNote = styled.p`
  margin: 0 0 10px; font-size: 13px; color: ${({ theme }) => theme.muted};`
