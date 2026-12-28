import styled from 'styled-components'

export const PickerWrap = styled.div`
  display: flex; align-items: center; gap: 6px; width: 176px;
  > div { flex: 1; min-width: 0; }
  @media (max-width: 640px) { width: 150px; }
`
export const PickerIcon = styled.span`
  display: inline-flex; color: ${({theme})=>theme.muted};
`
