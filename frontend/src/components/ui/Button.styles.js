import styled, { css, keyframes } from 'styled-components'

const spin = keyframes`to { transform: rotate(360deg); }`

const variants = {
  primary: css`
    background: ${({ theme }) => theme.accentStrong};
    border-color: ${({ theme }) => theme.accentStrong};
    color: ${({ theme }) => theme.onAccent};
    &:hover:not(:disabled) {
      background: color-mix(in srgb, ${({ theme }) => theme.accentStrong} 88%, #000);
      border-color: color-mix(in srgb, ${({ theme }) => theme.accentStrong} 88%, #000);
    }`,
  ghost: css`
    background: transparent; border-color: transparent;
    color: ${({ theme }) => theme.accent};
    &:hover:not(:disabled) { background: ${({ theme }) => theme.accentSoft}; }`,
  danger: css`
    background: ${({ theme }) => theme.errorStrong};
    border-color: ${({ theme }) => theme.errorStrong};
    color: ${({ theme }) => theme.onAccent};
    &:hover:not(:disabled) {
      background: color-mix(in srgb, ${({ theme }) => theme.errorStrong} 88%, #000);
      border-color: color-mix(in srgb, ${({ theme }) => theme.errorStrong} 88%, #000);
    }`,
  soft: css`
    background: ${({ theme }) => theme.accentSoft}; border-color: transparent;
    color: ${({ theme }) => theme.accentText};
    &:hover:not(:disabled) {
      background: color-mix(in srgb, ${({ theme }) => theme.accentSoft} 70%, ${({ theme }) => theme.accent});
    }`,
}

const sizes = {
  sm: css`padding: 6px 14px; font-size: ${({ theme }) => theme.typography.bodySm.size}; min-height: 40px;`,
  md: css`padding: 9px 18px; min-height: 42px;`,
  lg: css`padding: 13px 24px; font-size: ${({ theme }) => theme.typography.body.size}; min-height: 50px;`,
}

/**
 * Button primitive (styled, so `styled(Button)` extensions keep working).
 * $variant: primary | ghost | danger | soft (default: bordered panel).
 * $size: sm | md (default) | lg. $big: full width. $loading: spinner +
 * aria-busy + disabled (double-submit guard stays in the handlers).
 * No default `type` — form submit buttons rely on the native default.
 */
export const Button = styled.button.attrs(({ $loading, disabled }) => ({
  'aria-busy': $loading || undefined,
  disabled: disabled || $loading || undefined,
}))`
  display: inline-flex; align-items: center; justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  cursor: pointer; border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel};
  color: ${({ theme }) => theme.text};
  border-radius: ${({ theme }) => theme.radii.pill};
  font-weight: 600; line-height: 1.45; font-variant-numeric: tabular-nums;
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover:not(:disabled) { background: ${({ theme }) => theme.hover}; }
  &:active:not(:disabled) {
    background: color-mix(in srgb, ${({ theme }) => theme.hover} 70%, ${({ theme }) => theme.border});
  }
  &:disabled { opacity: .55; cursor: not-allowed; }
  ${({ $size }) => sizes[$size] || sizes.md}
  ${({ $variant }) => variants[$variant] || ''}
  ${({ $big }) => $big && css`width: 100%; padding: 13px; min-height: 50px;
    font-size: ${({ theme }) => theme.typography.body.size};`}
  ${({ $loading }) => $loading && css`
    cursor: wait;
    &::after {
      content: ''; width: 14px; height: 14px; flex: none;
      border-radius: 50%; border: 2px solid currentColor;
      border-top-color: transparent;
      animation: ${spin} .7s linear infinite;
    }`}
`
