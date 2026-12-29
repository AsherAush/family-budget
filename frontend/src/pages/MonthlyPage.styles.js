import styled from 'styled-components'

export const Layout = styled.div`
  display: grid; grid-template-columns: 236px minmax(0, 1fr);
  gap: ${({ theme }) => theme.spacing[5]}; align-items: start;
  @media ${({ theme }) => theme.media.monthly} {
    grid-template-columns: minmax(0, 1fr);
    gap: ${({ theme }) => theme.spacing[3]};
  }
`
export const Content = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[5]}; min-width: 0;
  & > * { min-width: 0; }
  & [id] { scroll-margin-top: calc(var(--header-h, 72px) + 16px); }
  @media ${({ theme }) => theme.media.monthly} {
    & [id] { scroll-margin-top: calc(var(--header-h, 72px) + 72px); }
  }
`
export const PageHead = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: ${({ theme }) => theme.spacing[3]};
  & > button { min-height: 50px; }
  @media ${({ theme }) => theme.media.sm} {
    & > button { width: 100%; }
  }
`
export const ContextLine = styled.p`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.body.size};
  max-width: 560px;
`
export const SummaryBlock = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[5]}; min-width: 0;
`
