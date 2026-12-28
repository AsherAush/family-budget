import styled from 'styled-components'

export const Wrap = styled.div`
  margin-top: 18px; border-top: 1px solid ${({ theme }) => theme.border};
  padding-top: 16px;`

export const Title = styled.h3`margin-bottom: 12px;`

export const List = styled.ul`
  list-style: none; padding: 0; display: grid; gap: 10px;`

export const Row = styled.li`
  display: flex; align-items: center; gap: 12px; font-size: 14px; flex-wrap: wrap;`

export const RowName = styled.span`font-weight: 600; min-width: 130px;`

export const TrackGrow = styled.span`flex: 1; min-width: 90px;`
