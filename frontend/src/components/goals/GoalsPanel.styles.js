import styled from 'styled-components'
import { Input } from '../ui/fields.js'

export const FormBox = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.panel2};
  padding: ${({ theme }) => theme.spacing[4]};
`
export const GoalForm = styled.form`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  align-items: end;
`
export const Field = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]}; min-width: 0;
  input { min-height: 44px; }
`
export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const DateInput = styled(Input)`padding: 8px 10px;`
export const FormActions = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
  button { min-height: 44px; }
`
export const Grid = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  @media ${({ theme }) => theme.media.sm} { grid-template-columns: 1fr; }
`
