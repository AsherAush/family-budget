import styled from 'styled-components'
/** Small category color dot. $color = hex. */
export const Dot = styled.i`
  width: 11px; height: 11px; border-radius: 3px; flex: none; display: inline-block;
  margin-inline-end: 8px; background: ${({$color})=>$color};`
export default Dot
