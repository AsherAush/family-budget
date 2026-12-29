import styled from 'styled-components'

export const EditForm = styled.form`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  button { min-height: 44px; }
`
export const EditField = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  input { min-height: 44px; }
`
export const EditLabel = styled.label`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const EditActions = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
`
