import styled from 'styled-components'
import { Card } from './Card.jsx'

export const PanelRoot = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  align-content: start;
  @media ${({ theme }) => theme.media.md} { padding: 19px; }
`
export const PanelHead = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]}; flex-wrap: wrap;
`
export const PanelTitle = styled.h2`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  margin-bottom: 0;
`
export const PanelActions = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`
