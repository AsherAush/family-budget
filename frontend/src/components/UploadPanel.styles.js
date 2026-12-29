import styled, { css } from 'styled-components'

export const Description = styled.p`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  max-width: 720px;
`
export const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
  gap: ${({ theme }) => theme.spacing[3]};
`
export const Box = styled.label`
  display: grid; gap: ${({ theme }) => theme.spacing[1]};
  justify-items: center; text-align: center; cursor: pointer;
  min-height: 44px;
  padding: ${({ theme }) => theme.spacing[6]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.xl};
  border: 1.5px dashed color-mix(in srgb, ${({ theme }) => theme.muted} 55%, transparent);
  background: ${({ theme }) => theme.panel};
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    border-color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    box-shadow ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover { background: ${({ theme }) => theme.accentSoft};
    border-color: ${({ theme }) => theme.accent}; }
  &:focus-within { border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentSoft}; }
  ${({ $busy }) => $busy && css`opacity: .6; pointer-events: none;`}
  ${({ $disabled, $busy }) => $disabled && !$busy && css`opacity: .6;`}
`
export const BoxIcon = styled.span`
  line-height: 1.3; color: ${({ theme }) => theme.accent};
  & .icon { width: 34px; height: 34px; margin-inline-end: 0; }
`
export const Hint = styled.small`color: ${({ theme }) => theme.muted};`

const msgTones = {
  success: css`
    background: color-mix(in srgb, ${({ theme }) => theme.income} 9%, ${({ theme }) => theme.panel});
    border: 1px solid color-mix(in srgb, ${({ theme }) => theme.income} 35%, transparent);`,
  error: css`
    background: ${({ theme }) => theme.errorSoft};
    border: 1px solid color-mix(in srgb, ${({ theme }) => theme.error} 40%, transparent);
    color: ${({ theme }) => theme.error};`,
  info: css`
    background: ${({ theme }) => theme.accentSoft};
    border: 1px solid color-mix(in srgb, ${({ theme }) => theme.accent} 35%, transparent);`,
}
export const Msg = styled.p`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.lg};
  .icon { margin-inline-end: 0; flex: none; }
  ${({ $kind }) => msgTones[$kind] || msgTones.info}
`
