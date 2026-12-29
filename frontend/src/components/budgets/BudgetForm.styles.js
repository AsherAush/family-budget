import styled from 'styled-components'

export const Form = styled.form`
  display: flex; align-items: end; gap: ${({ theme }) => theme.spacing[3]};
  flex-wrap: wrap;
  > button { min-height: 44px; }
`
export const Field = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  flex: 1 1 200px; max-width: 300px; min-width: 0;
`
export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const FormHint = styled.p`
  flex-basis: 100%; margin: 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
