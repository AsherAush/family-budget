import styled from 'styled-components'
import { Input } from '../ui/fields.js'

export const FieldWrap = styled.div`
  position: relative; display: grid; gap: ${({ theme }) => theme.spacing[2]};
  text-align: start;
`
export const FieldLabel = styled.label`
  font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  color: ${({ theme }) => theme.text};
`
export const InputWrap = styled.div`position: relative;`
export const PasswordInput = styled(Input)`
  width: 100%; min-height: 48px;
  /* Eye sits at inline-end (physical left in RTL); the LTR text
     starts at the left too, so reserve physical left padding or
     the text slides under the eye. */
  padding: 12px 16px; padding-left: 52px; text-align: left;
  border-radius: ${({ theme }) => theme.radii.md};
`
export const EyeButton = styled.button`
  position: absolute; inset-inline-end: 2px; top: 50%;
  transform: translateY(-50%);
  display: grid; place-items: center;
  width: 44px; height: 44px;
  border: 0; border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent; cursor: pointer;
  color: ${({ theme }) => theme.muted};
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.hover};
    color: ${({ theme }) => theme.text};
  }
  &:disabled { opacity: .55; cursor: not-allowed; }
  .icon { margin: 0 !important; }
`
