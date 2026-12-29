import styled, { css } from 'styled-components'
import { Button } from '../ui/Button.jsx'

export const AccountRow = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[4]}; flex-wrap: wrap;
  p { margin: 4px 0 0; }
  button { min-height: 44px; }
`
export const Divider = styled.hr`
  border: 0; border-top: 1px solid ${({ theme }) => theme.border};
  margin: 0; width: 100%;
`
export const ThemeGrid = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
`
export const ThemeCard = styled(Button)`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  justify-items: center; text-align: center;
  padding: ${({ theme }) => theme.spacing[4]};
  min-height: 44px; border-radius: ${({ theme }) => theme.radii.lg};
  font-weight: 600;
  background: ${({ theme }) => theme.panel};
  border: 2px solid ${({ theme }) => theme.border};
  span { display: inline-flex; align-items: center; gap: 6px; }
  strong {
    color: ${({ theme }) => theme.accent};
    font-size: ${({ theme }) => theme.typography.bodySm.size};
    display: inline-flex; align-items: center; gap: 4px;
  }
  ${({ $active, theme }) => $active && css`
    border-color: ${theme.accent};
    box-shadow: 0 0 0 3px ${theme.accentSoft};
  `}
`
/** Theme preview frame; $colors = that theme's token set. */
export const Preview = styled.span`
  width: 100%; max-width: 150px; height: 76px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.border};
  overflow: hidden; display: grid; align-content: center;
  gap: 7px; padding: 12px;
  background: ${({ $colors, theme }) => $colors?.bg || theme.bg};
`
export const PreviewBar = styled.span`
  display: block; height: 26px; border-radius: 6px;
  background: ${({ $colors }) => $colors.panel};
  border: 1px solid ${({ $colors }) => $colors.border};
  box-shadow: inset 0 0 0 6px ${({ $colors }) => $colors.bg};
`
export const PreviewLine = styled.span`
  display: block; height: 9px; border-radius: ${({ theme }) => theme.radii.pill};
  width: ${({ $strong, $accent }) => ($strong ? '62%' : $accent ? '38%' : '85%')};
  background: ${({ $colors, $accent }) =>
    $accent ? $colors.accentStrong : $colors.text};
  opacity: ${({ $strong, $accent }) => ($strong || $accent ? 1 : 0.45)};
`
export const ShortcutList = styled.ul`
  list-style: none; padding: 0; margin: ${({ theme }) => theme.spacing[3]} 0 0;
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  color: ${({ theme }) => theme.muted};
`
export const Kbd = styled.kbd`
  display: inline-block; min-width: 30px; text-align: center;
  padding: 3px 8px; margin-inline-end: 6px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.tabsBg};
  border: 1px solid ${({ theme }) => theme.border};
  border-bottom-width: 3px;
  color: ${({ theme }) => theme.text};
  font-family: inherit; font-weight: 700;
`
export const Credit = styled.p`
  margin: 0; text-align: center; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
