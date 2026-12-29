import styled, { css } from 'styled-components'

/** Collapsed look, shared by the user's toggle and the tablet range
    (821–1024px auto-collapses regardless of the stored preference).
    Labels hide; every item keeps its aria-label + native tooltip. */
const collapsedCss = css`
  width: 72px;
  padding-inline: 10px;
  .sb-hide { display: none; }
  .sb-only-collapsed { display: flex; }
  .sb-brand { justify-content: center; padding-inline: 0; }
  .sb-item, .sb-add, .sb-account { justify-content: center; padding-inline: 0; }
  .sb-group-label {
    height: 1px; padding: 0; margin: 10px 8px;
    background: ${({ theme }) => theme.border};
    font-size: 0; overflow: hidden;
  }
`

export const Aside = styled.aside`
  position: sticky; top: 0;
  height: 100dvh;
  width: 248px;
  display: flex; flex-direction: column;
  gap: ${({ theme }) => theme.spacing[3]};
  padding: 18px 14px calc(14px + env(safe-area-inset-bottom));
  background: ${({ theme }) => theme.panel};
  border-inline-end: 1px solid ${({ theme }) => theme.border};
  transition: width ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easing};
  .sb-only-collapsed { display: none; }
  ${({ $collapsed }) => $collapsed && collapsedCss}
  @media ${({ theme }) => theme.media.upMd} and ${({ theme }) => theme.media.lg} {
    ${collapsedCss}
    .sb-toggle { display: none; }
  }
  @media ${({ theme }) => theme.media.md} { display: none; }
`

export const Brand = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: 2px 8px 6px;
`
export const LogoMark = styled.span`
  flex: none; width: 40px; height: 40px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.heroBg};
  color: ${({ theme }) => theme.onAccent};
  .icon { margin: 0; }
`
export const BrandText = styled.span`
  display: grid; line-height: 1.3; min-width: 0;
  strong { font-size: 17px; font-weight: 800; white-space: nowrap; }
  small {
    color: ${({ theme }) => theme.muted};
    font-size: ${({ theme }) => theme.typography.caption.size};
    font-weight: 600; white-space: nowrap;
    overflow: hidden; text-overflow: ellipsis;
  }
`

export const AddButton = styled.button`
  display: flex; align-items: center; justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  min-height: 48px; padding: 10px 16px;
  border: none; border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.accentStrong};
  color: ${({ theme }) => theme.onAccent};
  font-weight: 700; cursor: pointer;
  box-shadow: ${({ theme }) => theme.shadowSm};
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover:not(:disabled) {
    background: color-mix(in srgb, ${({ theme }) => theme.accentStrong} 88%, #000);
  }
  &:disabled { opacity: .55; cursor: not-allowed; box-shadow: none; }
  .icon { margin: 0; }
`

export const NavScroll = styled.nav`
  flex: 1; min-height: 0; overflow-y: auto;
  display: grid; align-content: start; gap: 2px;
  scrollbar-width: thin;
`
export const GroupLabel = styled.div`
  padding: 14px 12px 4px;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: 700;
`

/** Nav row. Active is never color-only: soft surface + bold + an
    inline-start indicator bar. */
export const NavItem = styled.button`
  position: relative;
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  width: 100%; min-height: 44px;
  padding: 9px 12px;
  border: none; border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  color: ${({ theme }) => theme.muted};
  font-weight: 600; text-align: start; cursor: pointer;
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  .icon { margin: 0; flex: none; }
  &:hover { background: ${({ theme }) => theme.hover}; color: ${({ theme }) => theme.text}; }
  ${({ $active, theme }) => $active && css`
    background: ${theme.accentSoft};
    color: ${theme.accentText};
    font-weight: 800;
    &:hover { background: ${theme.accentSoft}; color: ${theme.accentText}; }
    &::before {
      content: ''; position: absolute;
      inset-inline-start: 0; top: 10px; bottom: 10px; width: 3px;
      border-radius: ${theme.radii.pill};
      background: ${theme.accent};
    }
  `}
`
export const NavItemLabel = styled.span`
  flex: 1; min-width: 0; white-space: nowrap;
  overflow: hidden; text-overflow: ellipsis;
`

export const SidebarFoot = styled.div`
  display: grid; gap: 2px;
  border-top: 1px solid ${({ theme }) => theme.border};
  padding-top: ${({ theme }) => theme.spacing[3]};
`
export const AccountRow = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  min-height: 44px; padding: 4px 8px;
`
export const Avatar = styled.span`
  flex: none; width: 34px; height: 34px;
  display: inline-flex; align-items: center; justify-content: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.accentSoft};
  color: ${({ theme }) => theme.accentText};
  font-weight: 800; text-transform: uppercase;
  .icon { margin: 0; }
`
export const AccountText = styled.span`
  flex: 1; min-width: 0; display: grid; line-height: 1.35;
  strong {
    font-size: ${({ theme }) => theme.typography.bodySm.size};
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  small { color: ${({ theme }) => theme.muted}; font-size: ${({ theme }) => theme.typography.caption.size}; }
`
export const LogoutButton = styled.button`
  flex: none; width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: ${({ theme }) => theme.radii.md};
  background: transparent; color: ${({ theme }) => theme.muted};
  cursor: pointer;
  .icon { margin: 0; }
  &:hover { background: ${({ theme }) => theme.expenseSoft}; color: ${({ theme }) => theme.expense}; }
`
