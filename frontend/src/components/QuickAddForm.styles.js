import styled from 'styled-components'
import { Input } from './ui/fields.js'

export const Form = styled.form`
  display: flex; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap; align-items: end;
  /* Amount is a short number: fixed proportion, note gets the room. */
  & > div:first-of-type { flex: 0 1 168px; min-width: 128px; }
  & > button { min-height: 44px; }
`
export const NoteInput = styled(Input)`
  flex: 1 1 130px; min-width: 0; min-height: 44px;
`
export const DateField = styled.label`
  display: grid; gap: ${({ theme }) => theme.spacing[1]};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-weight: 600; color: ${({ theme }) => theme.muted};
`
export const DateInput = styled(Input)`min-height: 44px; color-scheme: inherit;`
