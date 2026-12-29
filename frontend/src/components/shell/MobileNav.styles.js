import styled, { css } from 'styled-components'

export const BottomBar = styled.nav`
  display: none;
  @media ${({ theme }) => theme.media.md} {
    position: fixed; bottom: 0; inset-inline: 0;
    z-index: ${({ theme }) => theme.zIndex.nav};
    display: flex; align-items: stretch;
    background: ${({ theme }) => theme.topbar};
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-top: 1px solid ${({ theme }) => theme.border};
    padding: 4px 6px calc(4px + env(safe-area-inset-bottom));
  }
`

/** Touch target well above 44px; active is bold + pill + color. */
export const BarItem = styled.button`
  flex: 1; min-width: 0; min-height: 56px;
  display: grid; justify-items: center; align-content: center; gap: 2px;
  padding: 4px 2px;
  border: none; border-radius: ${({ theme }) => theme.radii.md};
  background: transparent;
  color: ${({ theme }) => theme.muted};
  cursor: pointer;
  .icon { margin: 0; }
  ${({ $active, theme }) => $active && css`
    color: ${theme.accentText};
    font-weight: 800;
  `}
`
export const BarIcon = styled.span`
  display: inline-flex; align-items: center; justify-content: center;
  min-width: 52px; height: 30px; padding-inline: 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  ${({ $active, theme }) => $active && css`background: ${theme.accentSoft};`}
  .icon { margin: 0; }
`
export const BarLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: inherit; line-height: 1.3; white-space: nowrap;
`

export const CenterWrap = styled.div`
  flex: 1; display: grid; justify-items: center; align-content: start;
`
export const CenterButton = styled.button`
  width: 56px; height: 56px; margin-top: -20px;
  display: inline-flex; align-items: center; justify-content: center;
  border: 3px solid ${({ theme }) => theme.bg};
  border-radius: 50%;
  background: ${({ theme }) => theme.accentStrong};
  color: ${({ theme }) => theme.onAccent};
  box-shadow: ${({ theme }) => theme.shadowMd};
  cursor: pointer;
  .icon { margin: 0; }
  &:hover:not(:disabled) {
    background: color-mix(in srgb, ${({ theme }) => theme.accentStrong} 88%, #000);
  }
  &:disabled { opacity: .55; cursor: not-allowed; box-shadow: none; }
`
export const CenterLabel = styled.span`
  font-size: ${({ theme }) => theme.typography.label.size};
  font-weight: 700; line-height: 1.3;
  color: ${({ theme, $muted }) => ($muted ? theme.muted : theme.accent)};
  margin-top: 1px;
`

export const MoreAccount = styled.p`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
`
export const MoreList = styled.div`
  display: grid; gap: 2px;
`
export const MoreItem = styled.button`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  width: 100%; min-height: 52px; padding: 10px 12px;
  border: none; border-radius: ${({ theme }) => theme.radii.md};
  background: transparent; color: ${({ theme }) => theme.text};
  font-weight: 600; text-align: start; cursor: pointer;
  .icon { margin: 0; flex: none; }
  &:hover { background: ${({ theme }) => theme.hover}; }
  ${({ $active, theme }) => $active && css`
    background: ${theme.accentSoft};
    color: ${theme.accentText};
    font-weight: 800;
    &:hover { background: ${theme.accentSoft}; }
  `}
  ${({ $danger, theme }) => $danger && css`
    color: ${theme.expense};
    &:hover { background: ${theme.expenseSoft}; }
  `}
`
export const MoreItemLabel = styled.span`flex: 1; min-width: 0;`
export const MoreDivider = styled.hr`
  border: none; border-top: 1px solid ${({ theme }) => theme.border};
  margin: ${({ theme }) => theme.spacing[2]} 0;
`
