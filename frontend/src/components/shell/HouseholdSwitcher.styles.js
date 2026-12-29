import styled, { css } from 'styled-components'

/**
 * Sidebar variant: full width under the brand, with a small label.
 * TopBar variant: only where the sidebar cannot show it — tablet
 * (auto-collapsed rail) and mobile (sidebar hidden) — so exactly
 * one switcher is visible at a time on those widths.
 */
export const Root = styled.div`
  display: grid; gap: 6px; min-width: 0;
  ${({ $variant, theme }) => $variant === 'topbar' && css`
    display: none;
    @media ${theme.media.lg} {
      display: flex; align-items: center; gap: ${theme.spacing[2]};
      width: 196px; flex: none;
      > div { flex: 1; min-width: 0; }
    }
    @media ${theme.media.md} {
      flex: 1 1 auto; width: auto; min-width: 0;
    }
  `}
  /* Chip-only (single household, viewer): no select to size for. */
  ${({ $variant, $chipOnly, theme }) => $variant === 'topbar' && $chipOnly && css`
    @media ${theme.media.lg} { width: auto; flex: none; }
    @media ${theme.media.md} { flex: none; }
  `}
`

export const SwitcherLabel = styled.span`
  padding-inline: 8px;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: 700;
`

/** Read-only role indication; the select label also carries the
    suffix, so on narrow screens the chip can hide without losing it. */
export const ViewerChip = styled.span`
  justify-self: start;
  display: inline-flex; align-items: center; gap: 5px;
  padding: 2px 10px;
  border: 1px solid currentColor; border-radius: ${({ theme }) => theme.radii.pill};
  color: ${({ theme }) => theme.warning};
  background: ${({ theme }) => theme.warningSoft};
  font-size: ${({ theme }) => theme.typography.caption.size};
  font-weight: 700; white-space: nowrap;
  .icon { margin: 0; }
  ${({ $variant, theme }) => $variant === 'topbar' && css`
    justify-self: auto; flex: none;
    @media ${theme.media.md} { display: none; }
  `}
`
