import styled, { css } from 'styled-components'
import { Button } from './ui/Button.jsx'

export const DangerPanel = styled.div`
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.expense} 35%, transparent);
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: ${({ theme }) => theme.spacing[5]};
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  h3 {
    margin: 0; display: inline-flex; align-items: center;
    gap: ${({ theme }) => theme.spacing[2]};
    color: ${({ theme }) => theme.expense};
  }
`
export const Intro = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted}; line-height: 1.6;
`
export const DangerActions = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
`
export const DangerButton = styled(Button)`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  justify-items: center; text-align: center;
  padding: ${({ theme }) => theme.spacing[5]} ${({ theme }) => theme.spacing[4]};
  min-height: 44px; font-weight: 700;
  color: ${({ theme }) => theme.expense};
  border: 1.5px dashed color-mix(in srgb, ${({ theme }) => theme.expense} 50%, transparent);
  background: ${({ theme }) => theme.panel};
  border-radius: ${({ theme }) => theme.radii.lg};
  small {
    color: ${({ theme }) => theme.muted}; font-weight: 400; line-height: 1.6;
    font-size: ${({ theme }) => theme.typography.bodySm.size};
  }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.expenseSoft}; }
  ${({ theme, $strong }) => $strong && css`
    color: ${theme.onAccent}; border-style: solid;
    border-color: ${theme.expenseStrong};
    background: ${theme.expenseStrong};
    small { color: ${theme.onAccentNegative}; }
    &:hover:not(:disabled), &:active:not(:disabled) {
      background: color-mix(in srgb, ${theme.expenseStrong} 88%, #000);
    }`}
`
export const UploadMsg = styled.p`
  margin: 0; padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.incomeSoft};
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.income} 35%, transparent);
`
export const TypedField = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  input { min-height: 44px; }
`
export const TypedLabel = styled.label`
  font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
