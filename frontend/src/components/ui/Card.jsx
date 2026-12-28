import styled from 'styled-components'
/** Flat card surface: hairline border, whisper shadow (Google/Apple clean). */
export const Card = styled.section`
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  border-radius: ${({theme})=>theme.radius}; padding: ${({$padding})=>$padding||'24px'};
  box-shadow: 0 1px 2px ${({theme})=>theme.shadow},
    0 1px 6px color-mix(in srgb, ${({theme})=>theme.shadow} 55%, transparent);
`
export default Card
