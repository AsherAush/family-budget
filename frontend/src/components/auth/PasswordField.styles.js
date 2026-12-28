import styled from 'styled-components'
import { Input } from '../ui/fields.js'

export const FieldWrap = styled.div`
  position: relative; display: grid; gap: 6px; text-align: start;
`
export const FieldLabel = styled.label`
  font-size: 14px; font-weight: 600; color: ${({theme})=>theme.text};
`
export const InputWrap = styled.div`position: relative;`
export const PasswordInput = styled(Input)`
  width: 100%; padding: 12px 16px; padding-inline-end: 46px; border-radius: 14px;
`
export const EyeButton = styled.button`
  position: absolute; inset-inline-end: 6px; top: 50%; transform: translateY(-50%);
  display: grid; place-items: center; width: 36px; height: 36px;
  border: 0; border-radius: 99px; background: transparent; cursor: pointer;
  color: ${({theme})=>theme.muted};
  &:hover { background: ${({theme})=>theme.hover}; color: ${({theme})=>theme.text}; }
  .icon { margin: 0 !important; }
`
