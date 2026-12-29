import styled, { css } from 'styled-components'
import { Chip } from '../../components/ui/Chip.jsx'

/* Reserved row height: chips loading in do not shift what follows. */
export const Chips = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
  align-items: center; min-height: 44px;
`
export const HomeChip = styled(Chip)`
  min-height: 44px;
  padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.pill};
  font-weight: 600; font-size: ${({ theme }) => theme.typography.bodySm.size};
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  max-width: 100%;
  &:hover:not(:disabled) { background: ${({ theme }) => theme.hover}; }
  ${({ $tone, theme }) => $tone === 'good' && css`
    border-color: color-mix(in srgb, ${theme.income} 45%, transparent);
    color: ${theme.income};`}
  ${({ $tone, theme }) => $tone === 'bad' && css`
    border-color: color-mix(in srgb, ${theme.expense} 45%, transparent);
    color: ${theme.expense};`}
`
export const StatusLine = styled.p`
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  .icon { margin-inline-end: 0; }
`
