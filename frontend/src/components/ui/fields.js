import styled, { css } from 'styled-components'

/** Shared field surface (Input/Textarea/Select trigger/AmountInput). */
export const fieldCss = css`
  background: ${({ theme }) => theme.inputBg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 10px 14px; outline: none; line-height: 1.45;
  transition: border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    box-shadow ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover:not(:disabled) {
    border-color: color-mix(in srgb, ${({ theme }) => theme.muted} 55%, transparent);
  }
  &:focus, &:focus-within {
    border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentSoft};
  }
  &:disabled { opacity: .55; cursor: not-allowed; }
  &::placeholder { color: ${({ theme }) => theme.muted}; }
`
export const Input = styled.input`${fieldCss}`
export const Textarea = styled.textarea`${fieldCss}`
