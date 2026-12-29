import styled from 'styled-components'
import { Input } from '../ui/fields.js'

export const MemberList = styled.ul`
  list-style: none; padding: 0; margin: ${({ theme }) => theme.spacing[3]} 0 0;
  display: grid;
`
export const MemberItem = styled.li`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[1]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:last-child { border-bottom: none; }
  button { min-height: 40px; }
`
export const MemberName = styled.span`
  font-weight: 600; min-width: 160px; overflow-wrap: anywhere;
`
export const MemberMeta = styled.span`
  flex: 1; color: ${({ theme }) => theme.muted}; min-width: 140px;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`
export const RoleChip = styled.span`
  font-size: 0.85em; font-weight: 700;
  padding: 2px 10px; border-radius: 999px;
  color: ${({ theme }) => theme.accent};
  border: 1px solid currentColor;
`
export const WaitingBox = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap; margin-top: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.panel};
  span { flex: 1; min-width: 200px; }
  button { min-height: 40px; }
`
export const InviteForm = styled.form`
  display: flex; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap; margin-top: ${({ theme }) => theme.spacing[4]};
  align-items: stretch;
`
export const EmailInput = styled(Input)`
  flex: 1; min-width: 220px; text-align: left;
`
export const NameForm = styled.form`
  display: flex; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap; margin-top: ${({ theme }) => theme.spacing[3]};
  align-items: stretch;
  button { min-height: 44px; }
`
export const NameInput = styled(Input)`
  flex: 1; min-width: 200px;
`
