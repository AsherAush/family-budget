import styled from 'styled-components'

export const DeleteForm = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  max-width: 420px;
  input { min-height: 44px; }
`
