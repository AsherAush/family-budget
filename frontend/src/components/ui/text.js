import styled from 'styled-components'

export const Muted = styled.span`color: ${({ theme }) => theme.muted};`
export const Pos = styled.span`
  color: ${({ theme }) => theme.income}; font-variant-numeric: tabular-nums;`
export const Neg = styled.span`
  color: ${({ theme }) => theme.expense}; font-variant-numeric: tabular-nums;`
/** Inline amount; $tone: pos | neg | income | expense | saving. */
export const Amount = styled.span`
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $tone }) => ({
    pos: theme.income, income: theme.income,
    neg: theme.expense, expense: theme.expense,
    saving: theme.saving, warning: theme.warning,
  }[$tone] || 'inherit')};`
export const ErrorText = styled.p`
  color: ${({ theme }) => theme.error};
  margin-top: ${({ theme }) => theme.spacing[3]};`
export const SectionTitle = styled.h2`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};`
/**
 * Legacy inline empty message (styled only). New code should use the
 * EmptyState component (ui/EmptyState.jsx) with icon/title/action;
 * existing `as="p"` usages keep working until they migrate.
 */
export const EmptyState = styled.div`
  text-align: center; color: ${({ theme }) => theme.muted};
  padding: ${({ theme }) => theme.spacing[8]} 18px;
  line-height: 1.8; font-size: ${({ theme }) => theme.typography.body.size};`
