import styled from 'styled-components'

export const Home = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[5]};
  max-width: 1060px; margin: 0 auto; width: 100%; min-width: 0;
`
export const HomeGrid = styled.div`
  display: grid; grid-template-columns: 1.1fr 1fr;
  gap: ${({ theme }) => theme.spacing[4]}; align-items: start;
  & > * { min-width: 0; }
  @media ${({ theme }) => theme.media.md} { grid-template-columns: minmax(0, 1fr); }
`
