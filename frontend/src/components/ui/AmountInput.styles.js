import styled, { css } from 'styled-components'
import { fieldCss } from './fields.js'

export const AmountField = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  min-width: 0;
`
export const AmountLabel = styled.label`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 600;
  ${({ $hidden }) => $hidden && css`
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip-path: inset(50%); white-space: nowrap;
  `}
`
export const AmountWrap = styled.div`
  ${fieldCss}
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  padding-block: 0; min-height: 44px;
  ${({ $disabled }) => $disabled && css`opacity: .55;`}
`
export const AmountFieldInput = styled.input`
  flex: 1; min-width: 0; border: none; outline: none; background: transparent;
  padding: 10px 0; line-height: 1.45;
  font-variant-numeric: tabular-nums;
  &::placeholder { color: ${({ theme }) => theme.muted}; }
  &:disabled { cursor: not-allowed; }
`
export const AmountSuffix = styled.span`
  flex: none; color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-variant-numeric: tabular-nums;
`
export const AmountHint = styled.span`
  color: ${({ theme, $error }) => $error ? theme.error : theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
