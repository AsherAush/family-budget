import styled from 'styled-components'

export const UserList = styled.ul`
  list-style: none; padding: 0; margin: ${({ theme }) => theme.spacing[3]} 0 0;
  display: grid;
`
export const UserItem = styled.li`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[1]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:last-child { border-bottom: none; }
  button { min-height: 40px; }
`
export const UserEmail = styled.span`
  font-weight: 600; min-width: 180px; overflow-wrap: anywhere;
`
export const UserMeta = styled.span`
  flex: 1; color: ${({ theme }) => theme.muted}; min-width: 140px;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`
export const StatusChip = styled.span`
  font-size: 0.85em; font-weight: 700;
  padding: 2px 10px; border-radius: 999px;
  color: ${({ theme, $status }) => $status === 'pending'
    ? theme.amber : $status === 'blocked' ? theme.red : theme.green};
  border: 1px solid currentColor;
`
