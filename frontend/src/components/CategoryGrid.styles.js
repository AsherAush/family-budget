import styled from 'styled-components'

export const TypeSection = styled.section`display: grid; gap: 14px;`

export const TypeTitle = styled.h2`
  display: flex; align-items: center; gap: 12px; font-size: 21px; margin: 6px 0 0;
  &::after { content: ""; flex: 1; height: 1px;
    background: ${({ theme }) => theme.border}; }`

export const TypeTotal = styled.span`
  color: ${({ $color }) => $color}; font-size: 19px;
  font-variant-numeric: tabular-nums;`

export const CatGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 16px;
  @media (max-width: 640px) { grid-template-columns: 1fr; }`
