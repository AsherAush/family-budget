import styled, { css } from 'styled-components'

export const Row = styled.tr`
  cursor: pointer;
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover { background: ${({ theme }) => theme.rowHover}; }
  ${({ $open, theme }) => $open && css`background: ${theme.accentSoft};`}
  &:hover td:last-child { color: ${({ theme }) => theme.accent}; }
`
export const NameCell = styled.td`overflow-wrap: anywhere;`
export const AmtCell = styled.td`
  text-align: end; font-weight: 700; white-space: nowrap;
  font-variant-numeric: tabular-nums;
  ${({ $zero, theme }) => $zero && css`color: ${theme.muted}; font-weight: 400;`}
`
export const PlusCell = styled.td`
  width: 48px; text-align: center; color: ${({ theme }) => theme.muted};
`
export const ToggleButton = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 40px; min-height: 40px;
  padding: ${({ theme }) => theme.spacing[2]};
  border: none; border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent; color: inherit; cursor: pointer;
  &:hover { color: ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.accentSoft}; }
  .icon { margin-inline-end: 0; }
`
export const InlineCell = styled.td`
  background: ${({ theme }) => theme.rowHover};
`
/* The month's transactions inside the open cell, each deletable. */
export const TxList = styled.ul`
  list-style: none; margin: 0 0 ${({ theme }) => theme.spacing[2]}; padding: 0;
  display: flex; flex-direction: column; gap: 2px;
`
export const TxItem = styled.li`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[1]} ${({ theme }) => theme.spacing[2]};
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.rowBorder};
`
export const TxDate = styled.span`
  color: ${({ theme }) => theme.muted}; white-space: nowrap;
  font-variant-numeric: tabular-nums;
`
export const TxNote = styled.span`
  flex: 1; min-width: 0; overflow: hidden;
  text-overflow: ellipsis; white-space: nowrap;
`
export const TxAmount = styled.strong`
  white-space: nowrap; font-variant-numeric: tabular-nums;
`
export const DeleteButton = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 40px; min-height: 40px;
  padding: ${({ theme }) => theme.spacing[2]};
  border: none; border-radius: ${({ theme }) => theme.radii.sm};
  background: transparent; color: ${({ theme }) => theme.muted};
  cursor: pointer;
  transition: color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover:not(:disabled) { color: ${({ theme }) => theme.expense};
    background: color-mix(in srgb, ${({ theme }) => theme.expense} 10%, transparent); }
  &:disabled { opacity: .45; cursor: default; }
  .icon { margin-inline-end: 0; }
`
export const EmptyNote = styled.p`
  margin: 0 0 ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  color: ${({ theme }) => theme.muted};
`
