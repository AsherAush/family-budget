import styled from 'styled-components'

export const Table = styled.table`
  & th { text-align: right; color: ${({ theme }) => theme.muted}; font-size: 13px;
    font-weight: 600; padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.border}; }
  & td { padding: 10px; border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; }
  & tbody tr:hover td { background: ${({ theme }) => theme.rowHover}; }`

export const TotalRow = styled.tr`
  & td { font-weight: 700;
    border-top: 1px solid ${({ theme }) => theme.border}; border-bottom: none; }`
