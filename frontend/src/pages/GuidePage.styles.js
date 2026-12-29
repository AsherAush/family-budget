import styled from 'styled-components'

export const GuideList = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  max-width: 860px; margin-inline: auto; width: 100%;
`
export const GuideSearch = styled.div`
  input { width: 100%; min-height: 48px; }
`
export const SectionBody = styled.ul`
  margin: 0; padding-inline-start: 20px;
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  line-height: 1.65; color: ${({ theme }) => theme.text};
`
