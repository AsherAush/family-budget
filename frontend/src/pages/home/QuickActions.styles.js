import styled, { css } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

export const Actions = styled.div`
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: ${({ theme }) => theme.spacing[3]};
  @media ${({ theme }) => theme.media.sm} { grid-template-columns: minmax(0, 1fr); }
`
const actionStyles = css`
  display: flex; align-items: center; justify-content: center;
  gap: ${({ theme }) => theme.spacing[2]};
  min-height: 52px;
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[2]};
  border-radius: ${({ theme }) => theme.radii.lg}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.body.size};
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  color: ${({ theme }) => theme.text};
  cursor: pointer; text-align: center;
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  .icon { width: 20px; height: 20px; margin-inline-end: 0; }
  &:hover { background: ${({ theme }) => theme.hover}; }
`
export const Action = styled(Button)`
  ${actionStyles}
  ${({ $primary, theme }) => $primary && css`
    background: ${theme.accentStrong}; border-color: ${theme.accentStrong};
    color: ${theme.onAccent};
    &:hover:not(:disabled) {
      background: color-mix(in srgb, ${theme.accentStrong} 88%, #000);
      border-color: color-mix(in srgb, ${theme.accentStrong} 88%, #000);
    }`}
`
export const UploadAction = styled.label`
  ${actionStyles}
  /* Ring when the visually-hidden file input inside takes keyboard focus. */
  &:focus-within { outline: 2px solid color-mix(in srgb, ${({ theme }) => theme.accent} 60%, transparent); outline-offset: 2px; }
  ${({ $busy }) => $busy && css`opacity: .6; pointer-events: none;`}
`
export const ActionIcon = styled.span`line-height: 1.2; display: inline-flex;`
