import styled from 'styled-components'

export const MutedCell = styled.td`color: ${({ theme }) => theme.muted};`

const typeColor = (theme, $type) => ({
  income: theme.income, expense: theme.expense, saving: theme.saving,
}[$type] || 'inherit')

export const AmtCell = styled.td`
  font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: ${({ theme, $type }) => typeColor(theme, $type)};`

export const ActionsCell = styled.td`white-space: nowrap; text-align: end;`

const ActionButton = styled.button`
  min-height: 40px; min-width: 40px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel}; border-radius: 99px;
  font-size: 14px; font-weight: 600; line-height: 1.45; cursor: pointer;
  white-space: nowrap;
  transition: background .15s ease, border-color .15s ease, color .15s ease;`

export const EditButton = styled(ActionButton)`
  color: ${({ theme }) => theme.accent};
  border-color: color-mix(in srgb, ${({ theme }) => theme.accent} 40%, transparent);
  padding: 6px 12px; margin-inline-end: 6px;
  &:hover { color: ${({ theme }) => theme.onAccent}; background: ${({ theme }) => theme.accentStrong}; }`

export const DuplicateButton = styled(ActionButton)`
  color: ${({ theme }) => theme.muted};
  padding: 6px 10px; margin-inline-end: 6px;
  &:hover { color: ${({ theme }) => theme.accent};
    background: ${({ theme }) => theme.accentSoft};
    border-color: color-mix(in srgb, ${({ theme }) => theme.accent} 40%, transparent); }
  &:disabled { opacity: .55; cursor: wait; }`

export const DeleteButton = styled(ActionButton)`
  color: ${({ theme }) => theme.expense};
  border-color: color-mix(in srgb, ${({ theme }) => theme.expense} 40%, transparent);
  padding: 6px 14px;
  &:hover { color: ${({ theme }) => theme.onAccent}; background: ${({ theme }) => theme.expenseStrong}; }`
