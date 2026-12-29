import styled from 'styled-components'
import { Card } from './Card.jsx'

export const toneColor = (theme, $tone) => ({
  income: theme.income, expense: theme.expense, saving: theme.saving,
  warning: theme.warning, error: theme.error, negative: theme.expense,
  rate: theme.warning, accent: theme.accent,
}[$tone] || 'inherit')

export const KpiRoot = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  align-content: start; padding: ${({ theme }) => theme.spacing[5]};
`
export const KpiLabel = styled.span`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 600;
`
export const KpiValue = styled.strong`
  font-size: ${({ theme }) => theme.typography.kpi.size};
  font-weight: ${({ theme }) => theme.typography.kpi.weight};
  line-height: ${({ theme }) => theme.typography.kpi.lineHeight};
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $tone }) => toneColor(theme, $tone)};
  overflow-wrap: anywhere;
  @media ${({ theme }) => theme.media.sm} { font-size: 23px; }
`
export const KpiHint = styled.span`
  color: ${({ theme, $tone }) => toneColor(theme, $tone) === 'inherit'
    ? theme.muted : toneColor(theme, $tone)};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
`
