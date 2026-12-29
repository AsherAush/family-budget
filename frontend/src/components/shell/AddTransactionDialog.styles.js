import styled, { css } from 'styled-components'
import { fieldCss } from '../ui/fields.js'

export const Form = styled.form`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
`

export const TypeGroup = styled.div`
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: ${({ theme }) => theme.spacing[2]};
  padding: 4px;
  background: ${({ theme }) => theme.tabsBg};
  border-radius: ${({ theme }) => theme.radii.pill};
`
export const TypeButton = styled.button`
  min-height: 44px; padding: 8px 6px;
  display: inline-flex; align-items: center; justify-content: center;
  gap: 6px;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent; color: ${({ theme }) => theme.muted};
  font-weight: 600; cursor: pointer;
  .icon { margin: 0; }
  &:hover:not(:disabled) { color: ${({ theme }) => theme.text}; }
  &:disabled { opacity: .55; cursor: not-allowed; }
  ${({ $selected, $tone, theme }) => $selected && css`
    background: ${theme.panel};
    border-color: ${theme[$tone]};
    color: ${theme[$tone]};
    font-weight: 800;
    box-shadow: ${theme.shadowSm};
    &:hover:not(:disabled) { color: ${theme[$tone]}; }
  `}
`

export const Field = styled.label`
  display: grid; gap: 6px;
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: 600; color: ${({ theme }) => theme.muted};
`
export const SelectField = styled.div`
  display: grid; gap: 6px;
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: 600; color: ${({ theme }) => theme.muted};
`
export const TextInput = styled.input`${fieldCss} width: 100%; min-height: 44px;`
export const DateInput = styled.input`
  ${fieldCss} width: 100%; min-height: 44px;
  color-scheme: inherit; font-variant-numeric: tabular-nums;
`
export const FormError = styled.p`
  color: ${({ theme }) => theme.error};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-weight: 600;
`
export const Actions = styled.div`
  display: flex; justify-content: flex-end; flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-top: ${({ theme }) => theme.spacing[2]};
`
