import styled from 'styled-components'

export const Minis = styled.section`
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
  /* Two columns on phones; the saving card spans the second row so
     amounts never squeeze or overflow. */
  @media ${({ theme }) => theme.media.sm} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${({ theme }) => theme.spacing[3]};
    & > :last-child { grid-column: 1 / -1; }
  }
`
