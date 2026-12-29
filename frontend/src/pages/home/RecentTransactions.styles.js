import styled from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

export const List = styled.ul`
  list-style: none; padding: 0; display: grid;
  li:last-child > button { border-bottom: none; }
`
export const Item = styled(Button)`
  display: flex; align-items: center;
  gap: ${({ theme }) => theme.spacing[3]};
  width: 100%; min-height: 56px; text-align: start;
  background: transparent; border: none;
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  padding: ${({ theme }) => theme.spacing[2]};
  border-radius: 0;
  .icon { margin-inline-end: 0; flex: none; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.rowHover}; }
`
export const RecentIcon = styled.span`
  flex: none; line-height: 1.3; display: inline-flex;
  .icon { width: 22px; height: 22px; }
`
export const RecentName = styled.span`
  flex: 1; display: grid; gap: 1px; font-weight: 600; min-width: 0;
`
export const RecentTitle = styled.span`
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
`
export const RecentMeta = styled.small`
  font-weight: 400; color: ${({ theme }) => theme.muted};
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  font-variant-numeric: tabular-nums;
`
export const Amount = styled.strong`
  font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: ${({ theme, $type }) => ({
    income: theme.income, saving: theme.saving, expense: theme.expense,
  }[$type] || theme.text)};
`
