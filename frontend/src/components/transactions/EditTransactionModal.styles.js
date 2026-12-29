import styled, { css } from 'styled-components'
import { Input } from '../ui/fields.js'

export const Form = styled.form`
  display: grid; gap: 13px;
`

const fieldCss = css`
  display: grid; gap: 6px; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 600;`
export const Field = styled.label`${fieldCss}`
export const SelectField = styled.div`${fieldCss}`

export const DateInput = styled(Input)`color-scheme: inherit;`

export const Actions = styled.div`
  display: flex; justify-content: flex-end;
  gap: ${({ theme }) => theme.spacing[3]}; margin-top: 6px;`
