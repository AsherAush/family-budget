import styled, { css } from 'styled-components'

/** Shared field surface (Input/Textarea/Select trigger/AmountInput). */
export const fieldCss = css`
  background: ${({ theme }) => theme.inputBg};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.md};
  min-height: 44px; padding: 9px 14px; outline: none; line-height: 1.45;
  transition: border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    box-shadow ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover:not(:disabled) {
    border-color: color-mix(in srgb, ${({ theme }) => theme.muted} 55%, transparent);
  }
  &:focus, &:focus-within {
    /* Soft single ring: muted accent border + low-opacity halo.
       No outline here — GlobalStyle excludes fields from its outline
       so the two never stack into a harsh double blue border. */
    border-color: color-mix(in srgb, ${({ theme }) => theme.accent} 65%, ${({ theme }) => theme.border});
    box-shadow: 0 0 0 3px color-mix(in srgb, ${({ theme }) => theme.accent} 16%, transparent);
  }
  &:disabled { opacity: .55; cursor: not-allowed; }
  &::placeholder { color: ${({ theme }) => theme.muted}; }
`
export const Input = styled.input`${fieldCss}`
export const Textarea = styled.textarea`${fieldCss}`
