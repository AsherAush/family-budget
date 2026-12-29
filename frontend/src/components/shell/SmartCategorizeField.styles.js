import styled from 'styled-components'
import { fieldCss } from '../ui/fields.js'

export const Field = styled.label`
  display: grid; gap: 6px;
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: 600; color: ${({ theme }) => theme.muted};
`

export const TextInput = styled.input`${fieldCss} width: 100%; min-height: 44px;`

export const Chip = styled.span`
  display: inline-flex; align-items: center; gap: 6px;
  justify-self: start;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.accentSoft};
  color: ${({ theme }) => theme.accentText};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-weight: 700;
`
