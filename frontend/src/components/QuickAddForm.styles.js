import styled from 'styled-components'
import { Input } from './ui/fields.js'

export const Form = styled.form`display: flex; gap: 8px; flex-wrap: wrap;`
export const AmountInput = styled(Input)`width: 120px;`
export const NoteInput = styled(Input)`flex: 1; min-width: 130px;`
export const DateInput = styled(Input)`color-scheme: inherit;`
