import styled from 'styled-components'

export const PickerWrap = styled.div`
  display: flex; align-items: center; gap: 6px; width: 190px;
  > div { flex: 1; min-width: 0; }
  @media ${({theme})=>theme.media.sm} { width: 158px; }
`
export const PickerIcon = styled.span`
  display: inline-flex; color: ${({theme})=>theme.muted};
`
