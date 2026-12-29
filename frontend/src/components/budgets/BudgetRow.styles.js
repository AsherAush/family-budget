import styled from 'styled-components'
import { rowEnter } from '../ui/layout.js'
import { Button } from '../ui/Button.jsx'

export const Row = styled.li`
  animation: ${rowEnter} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easeOut} both;
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[1]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  &:last-child { border-bottom: none; }
`
export const RowHead = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
`
export const RowName = styled.span`
  flex: 1; font-weight: 600; min-width: 150px;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
`
export const RowNumbers = styled.span`
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.muted};
  font-variant-numeric: tabular-nums; white-space: nowrap;
  strong { color: ${({ theme }) => theme.text}; }
`
export const RowActions = styled.span`
  display: inline-flex; gap: ${({ theme }) => theme.spacing[1]};
`
export const IconButton = styled(Button)`
  min-width: 44px; min-height: 44px; padding: 8px 12px;
  color: ${({ theme }) => theme.muted};
  &:hover:not(:disabled) { color: ${({ theme }) => theme.text}; }
`
export const AlertText = styled.span`
  display: inline-flex; align-items: center; gap: 6px;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $level }) =>
    $level === 'over' ? theme.expense
      : $level === 'warn' ? theme.warning : theme.muted};
  font-weight: ${({ $level }) => ($level === 'ok' ? 400 : 600)};
`
export const EditForm = styled.form`
  display: flex; align-items: end; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
  button { min-height: 44px; }
`
