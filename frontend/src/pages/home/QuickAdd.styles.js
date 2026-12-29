import styled, { css } from 'styled-components'
import { Input } from '../../components/ui/fields.js'

export const Form = styled.form`
  display: flex; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap; align-items: end;
  & > button { min-height: 44px; }
`
export const TypeGroup = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[1]};
  flex: 1 1 100%; flex-wrap: wrap;
`
const toneSoft = (theme, $tone) => ({
  income: theme.incomeSoft, expense: theme.expenseSoft, saving: theme.savingSoft,
}[$tone] || theme.accentSoft)
const toneText = (theme, $tone) => ({
  income: theme.income, expense: theme.expense, saving: theme.saving,
}[$tone] || theme.accent)

export const TypeButton = styled.button`
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  min-height: 44px; padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel}; color: ${({ theme }) => theme.muted};
  font-weight: 600; cursor: pointer;
  .icon { margin-inline-end: 0; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.hover}; }
  &:disabled { opacity: .55; cursor: not-allowed; }
  ${({ $selected, $tone, theme }) => $selected && css`
    background: ${toneSoft(theme, $tone)};
    border-color: ${toneText(theme, $tone)};
    color: ${toneText(theme, $tone)};
  `}
`
export const SelectWrap = styled.div`flex: 1 1 160px; min-width: 0;`
export const NoteInput = styled(Input)`
  flex: 1 1 140px; min-width: 0; min-height: 44px;
`
export const Field = styled.label`
  display: grid; gap: ${({ theme }) => theme.spacing[1]};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-weight: 600; color: ${({ theme }) => theme.muted};
`
export const DateInput = styled(Input)`min-height: 44px; color-scheme: inherit;`
export const Hint = styled.p`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
