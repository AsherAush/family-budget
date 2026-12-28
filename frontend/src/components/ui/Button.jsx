import styled, { css } from 'styled-components'
/** Button primitive. $variant: primary | ghost | danger | soft; $big full width. */
const variants = {
  primary: css`background: ${({theme})=>theme.accentStrong}; border-color: ${({theme})=>theme.accentStrong}; color: #fff;
    &:hover { background: color-mix(in srgb, ${({theme})=>theme.accentStrong} 88%, #000);
      border-color: color-mix(in srgb, ${({theme})=>theme.accentStrong} 88%, #000); }`,
  ghost: css`background: transparent; border-color: transparent; color: ${({theme})=>theme.accent};
    &:hover { background: ${({theme})=>theme.accentSoft}; }`,
  danger: css`background: ${({theme})=>theme.redStrong}; border-color: ${({theme})=>theme.redStrong}; color: #fff;
    &:hover { background: color-mix(in srgb, ${({theme})=>theme.redStrong} 88%, #000);
      border-color: color-mix(in srgb, ${({theme})=>theme.redStrong} 88%, #000); }`,
  soft: css`background: ${({theme})=>theme.accentSoft}; border-color: transparent;
    color: ${({theme})=>theme.accent};`,
}
export const Button = styled.button`
  cursor: pointer; border: 1px solid ${({theme})=>theme.border};
  background: ${({theme})=>theme.panel}; border-radius: 99px; padding: 9px 18px;
  font-weight: 600; line-height: 1.45;
  transition: background .15s ease, border-color .15s ease, color .15s ease;
  &:hover { background: ${({theme})=>theme.hover}; }
  &:active { background: color-mix(in srgb, ${({theme})=>theme.hover} 70%, ${({theme})=>theme.border}); }
  &:disabled { opacity: .55; cursor: wait; }
  ${({$variant}) => variants[$variant] || ''}
  ${({$big}) => $big && css`width: 100%; padding: 13px; font-size: 16px;`}
`
export default Button
