import styled, { css, keyframes } from 'styled-components'

export const PickerWrap = styled.div`
  position: relative;
  display: inline-flex; align-items: center; gap: 2px;
`

export const StepButton = styled.button`
  flex: none; width: 44px; height: 44px;
  display: inline-flex; align-items: center; justify-content: center;
  border: none; border-radius: 50%;
  background: transparent; color: ${({ theme }) => theme.muted};
  cursor: pointer;
  .icon { margin: 0; }
  &:hover:not(:disabled) {
    background: ${({ theme }) => theme.hover};
    color: ${({ theme }) => theme.text};
  }
  &:disabled { opacity: .35; cursor: not-allowed; }
`

export const LabelButton = styled.button`
  min-height: 44px; min-width: 132px;
  display: inline-flex; align-items: center; justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: 8px 14px;
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.panel};
  color: ${({ theme }) => theme.text};
  font-weight: 700; font-variant-numeric: tabular-nums;
  cursor: pointer;
  .icon { margin: 0; color: ${({ theme }) => theme.muted}; }
  &:hover { background: ${({ theme }) => theme.hover}; }
  ${({ $open, theme }) => $open && css`
    border-color: ${theme.accent};
    box-shadow: 0 0 0 3px ${theme.accentSoft};
  `}
  @media ${({ theme }) => theme.media.sm} { min-width: 104px; padding-inline: 8px; font-size: 15px; }
`

const pop = keyframes`
  from { opacity: 0; transform: translateY(-4px) scale(.99); }
  to { opacity: 1; transform: none; }`

export const Panel = styled.div`
  position: absolute; top: calc(100% + 8px); inset-inline-end: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  width: 292px; max-width: calc(100vw - 24px);
  padding: ${({ theme }) => theme.spacing[3]};
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  box-shadow: ${({ theme }) => theme.shadowMd};
  animation: ${pop} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easeOut} both;
`

export const PanelHead = styled.div`
  display: flex; align-items: center; justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[2]};
  margin-bottom: ${({ theme }) => theme.spacing[2]};
  strong { font-variant-numeric: tabular-nums; }
`

export const Grid = styled.div`
  display: grid; grid-template-columns: repeat(3, 1fr);
  gap: ${({ theme }) => theme.spacing[1]};
`

export const GridButton = styled.button`
  position: relative;
  min-height: 44px; padding: 8px 4px;
  border: 1px solid transparent;
  border-radius: ${({ theme }) => theme.radii.md};
  background: transparent; color: ${({ theme }) => theme.text};
  font-weight: 600; font-variant-numeric: tabular-nums;
  cursor: pointer;
  &:hover:not(:disabled) { background: ${({ theme }) => theme.hover}; }
  &:disabled { opacity: .35; cursor: not-allowed; }
  ${({ $selected, theme }) => $selected && css`
    background: ${theme.accentStrong};
    color: ${theme.onAccent};
    font-weight: 800;
    &:hover:not(:disabled) { background: ${theme.accentStrong}; }
  `}
  ${({ $today, $selected, theme }) => $today && css`
    &::after {
      content: ''; position: absolute;
      bottom: 5px; inset-inline-start: 50%; transform: translateX(50%);
      width: 5px; height: 5px; border-radius: 50%;
      background: ${$selected ? theme.onAccent : theme.accent};
    }
  `}
`
