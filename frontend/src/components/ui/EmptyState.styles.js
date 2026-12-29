import styled, { css } from 'styled-components'

export const EmptyWrap = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  justify-items: center; text-align: center;
  padding: ${({ theme }) => theme.spacing[8]} 18px;
  color: ${({ theme }) => theme.muted};
  ${({ $compact }) => $compact && css`
    padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[3]};
  `}
`
export const EmptyIcon = styled.span`
  display: inline-flex; align-items: center; justify-content: center;
  width: 52px; height: 52px; border-radius: 50%;
  background: ${({ theme }) => theme.panel2};
  color: ${({ theme }) => theme.muted};
  .icon { margin: 0; }
`
export const EmptyTitle = styled.strong`
  color: ${({ theme }) => theme.text};
  font-size: ${({ theme }) => theme.typography.body.size};
`
export const EmptyDescription = styled.p`
  max-width: 420px; line-height: 1.7;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const EmptyAction = styled.div`margin-top: ${({ theme }) => theme.spacing[2]};`
