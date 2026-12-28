import styled, { css } from 'styled-components'
const field = css`
  background: ${({theme})=>theme.inputBg}; border: 1px solid ${({theme})=>theme.border};
  border-radius: 12px; padding: 10px 14px; outline: none; line-height: 1.45;
  transition: border-color .15s ease, box-shadow .15s ease;
  &:hover { border-color: color-mix(in srgb, ${({theme})=>theme.muted} 55%, transparent); }
  &:focus { border-color: ${({theme})=>theme.accent};
    box-shadow: 0 0 0 3px ${({theme})=>theme.accentSoft}; }
`
export const Input = styled.input`${field}`
export const Textarea = styled.textarea`${field}`
