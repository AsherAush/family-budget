import styled from 'styled-components'

/** Flat card surface: hairline border, whisper shadow (token elevation). */
export const Card = styled.section`
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: ${({ $padding, theme }) => $padding || theme.spacing[6]};
  box-shadow: ${({ theme }) => theme.shadowSm};
`
export default Card
