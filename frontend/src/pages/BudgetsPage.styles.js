import styled from 'styled-components'

export const AlertsSummary = styled.p`
  margin: 0; display: flex; align-items: center; flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.warningSoft};
  color: ${({ theme }) => theme.warning};
  font-weight: 600;
`
export const FormBox = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.panel2};
  padding: ${({ theme }) => theme.spacing[4]};
`
export const BudgetList = styled.ul`
  list-style: none; padding: 0; margin: 0; display: grid;
`
