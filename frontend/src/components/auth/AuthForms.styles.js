import styled from 'styled-components'
import { Input } from '../ui/fields.js'

export const AuthForm = styled.form`display: grid; gap: 12px; margin-top: 24px;`
export const EmailInput = styled(Input)`
  padding: 13px 16px; text-align: center; border-radius: 14px; width: 100%;
`
export const FormTitle = styled.h2`
  font-size: 22px; font-weight: 700; margin: 12px 0 6px;
  color: ${({theme})=>theme.text};
`
export const Notice = styled.p`
  margin-top: 14px; padding: 12px 14px; border-radius: 14px; line-height: 1.7;
  text-align: start; font-size: 14.5px;
  color: ${({theme})=>theme.text};
  background: ${({theme})=>theme.accentSoft};
  border: 1px solid color-mix(in srgb, ${({theme})=>theme.accent} 30%, transparent);
`
export const SuccessText = styled.p`
  color: ${({theme})=>theme.green}; margin-top: 12px; font-weight: 600; line-height: 1.7;
`
