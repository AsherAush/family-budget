import styled from 'styled-components'

export const FormGrid = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  align-items: end;
`
export const Field = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]}; min-width: 0;
`
export const NoteField = styled(Field)`
  input { min-height: 44px; }
`
export const FieldLabel = styled.label`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const FormHint = styled.p`
  margin: ${({ theme }) => theme.spacing[2]} 0 0;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const FormActions = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
  margin-top: ${({ theme }) => theme.spacing[4]};
  button { min-height: 44px; }
`
