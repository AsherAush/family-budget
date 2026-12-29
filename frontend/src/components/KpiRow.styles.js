import styled from 'styled-components'

export const Kpis = styled.section`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: ${({ theme }) => theme.spacing[3]};
  & > * { min-width: 0; }
  /* Phones: 2 columns (2 + 2 + rate spanning), never one tall column
     and never a squeezed single row. */
  @media ${({ theme }) => theme.media.sm} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    & > :last-child { grid-column: 1 / -1; }
  }
`
