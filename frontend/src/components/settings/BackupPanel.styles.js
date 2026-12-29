import styled from 'styled-components'

export const BackupActions = styled.div`
  display: flex; flex-wrap: wrap; gap: ${({ theme }) => theme.spacing[3]};
  align-items: center; margin-block: ${({ theme }) => theme.spacing[3]};
  input[type='file'] { max-width: 100%; }
`
export const ModeRow = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  label {
    display: flex; gap: ${({ theme }) => theme.spacing[2]};
    align-items: center; cursor: pointer; line-height: 1.5;
  }
  input { width: 18px; height: 18px; accent-color: ${({ theme }) => theme.accent}; }
`
export const ResultBox = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: ${({ theme }) => theme.spacing[3]};
  display: grid; gap: 4px; line-height: 1.6;
`
