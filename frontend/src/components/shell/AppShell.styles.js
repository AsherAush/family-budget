import styled from 'styled-components'

/** App shell grid: in RTL the first column is the right-hand sidebar,
    the second is the content column (top bar + main). On mobile the
    sidebar hides and the bottom nav takes over (MobileNav). */
export const ShellGrid = styled.div`
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: start;
  min-height: 100dvh;
  @media ${({ theme }) => theme.media.md} {
    grid-template-columns: minmax(0, 1fr);
  }
`

export const ContentColumn = styled.div`
  min-width: 0;
  display: grid;
  align-content: start;
`
