import styled, { css } from 'styled-components'
import { Input } from './ui/fields.js'

export const Bar = styled.div`
  padding: 12px 20px; display: grid; gap: 7px;
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  ${({ $variant }) => $variant === 'empty' && css`padding: 9px 20px;`}
  ${({ $variant }) => $variant === 'editing' && css`
    display: flex; gap: 8px; align-items: center;`}`

export const LimitInput = styled(Input)`width: 130px;`

export const Meta = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: 10px; font-size: 14px; font-variant-numeric: tabular-nums;`

export const Actions = styled.span`
  display: flex; align-items: center; gap: 4px;`

export const IconButton = styled.button`
  padding: 3px 7px; border: none; background: transparent; font-size: 14px;
  border-radius: 99px; cursor: pointer; font-weight: 600; line-height: 1.45;
  color: ${({ theme }) => theme.text};
  transition: background .15s ease, color .15s ease;
  &:hover { background: ${({ theme }) => theme.hover}; }`

export const Remaining = styled.small`
  color: ${({ theme, $neg }) => ($neg ? theme.red : theme.muted)};`
