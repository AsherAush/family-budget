import styled, { css } from 'styled-components'
import { Chip } from './ui/Chip.jsx'

export const Bar = styled.div`
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[5]};
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  ${({ $variant, theme }) => $variant === 'empty' && css`
    padding: ${theme.spacing[2]} ${theme.spacing[5]};`}
  ${({ $variant, theme }) => $variant === 'editing' && css`
    display: flex; gap: ${theme.spacing[2]}; align-items: end; flex-wrap: wrap;
    & > button { min-height: 44px; }`}
  @media ${({ theme }) => theme.media.sm} {
    padding-inline: ${({ theme }) => theme.spacing[3]};
  }
`
export const SetChip = styled(Chip)`min-height: 40px;`
export const Meta = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-variant-numeric: tabular-nums;
`
export const Actions = styled.span`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[1]};
`
export const IconButton = styled.button`
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 40px; min-height: 40px; padding: ${({ theme }) => theme.spacing[2]};
  border: none; background: transparent;
  border-radius: ${({ theme }) => theme.radii.pill};
  cursor: pointer; color: ${({ theme }) => theme.text};
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  .icon { margin-inline-end: 0; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.hover}; }
  &:disabled { opacity: .5; cursor: wait; }
`
export const Remaining = styled.small`
  color: ${({ theme, $neg }) => ($neg ? theme.expense : theme.muted)};
  font-variant-numeric: tabular-nums;
`
