import styled from 'styled-components'

export const TypeSection = styled.section`
  display: grid; gap: ${({ theme }) => theme.spacing[4]}; min-width: 0;
`
export const TypeTitle = styled.h2`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  font-size: 21px; margin: ${({ theme }) => theme.spacing[2]} 0 0;
  &::after { content: ""; flex: 1; height: 1px;
    background: ${({ theme }) => theme.border}; }
`
export const TypeTotal = styled.span`
  color: ${({ $color }) => $color}; font-size: 19px;
  font-variant-numeric: tabular-nums;
`
export const CatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(330px, 100%), 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
  & > * { min-width: 0; }
`
export const ZeroSection = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
`
export const ZeroToggle = styled.button`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  width: 100%; min-height: 48px; text-align: start; cursor: pointer;
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px dashed ${({ theme }) => theme.border};
  background: transparent; color: ${({ theme }) => theme.muted};
  font-weight: 600; font-size: ${({ theme }) => theme.typography.body.size};
  .icon { margin-inline-end: 0; flex: none; }
  span {
    margin-inline-start: auto; font-weight: 400;
    font-size: ${({ theme }) => theme.typography.bodySm.size};
  }
  &:hover { background: ${({ theme }) => theme.hover}; color: ${({ theme }) => theme.text}; }
`
