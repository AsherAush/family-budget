import styled from 'styled-components'

export const Home = styled.div`
  display: grid; gap: 20px; max-width: 1060px; margin: 0 auto; width: 100%;
`
export const HomeGrid = styled.div`
  display: grid; grid-template-columns: 1.1fr 1fr; gap: 18px; align-items: start;
  @media (max-width: 820px) { grid-template-columns: 1fr; }
`
