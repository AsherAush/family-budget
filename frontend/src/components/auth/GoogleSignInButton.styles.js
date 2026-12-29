import styled, { css } from 'styled-components'

export const Divider = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  &::before, &::after {
    content: ''; flex: 1; height: 1px;
    background: ${({ theme }) => theme.border};
  }
`

export const Wrap = styled.div`
  display: grid; justify-items: center; gap: ${({ theme }) => theme.spacing[2]};
  min-height: 44px;
  ${({ $busy }) => $busy && css`
    pointer-events: none; opacity: .65;
  `}
`

export const BusyText = styled.span`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
