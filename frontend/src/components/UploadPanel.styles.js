import styled, { css } from 'styled-components'
import { Card } from './ui/Card.jsx'

export const Panel = styled(Card)`
  @media (max-width: 820px) { padding: 19px; }`

export const Grid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px;`

export const Box = styled.label`
  display: grid; gap: 5px; justify-items: center; text-align: center; cursor: pointer;
  padding: 28px 16px; border-radius: ${({ theme }) => theme.radius};
  border: 1.5px dashed color-mix(in srgb, ${({ theme }) => theme.muted} 55%, transparent);
  background: ${({ theme }) => theme.panel};
  transition: background .15s ease, border-color .15s ease, box-shadow .15s ease;
  &:hover { background: ${({ theme }) => theme.accentSoft};
    border-color: ${({ theme }) => theme.accent}; }
  &:focus-within { border-color: ${({ theme }) => theme.accent};
    box-shadow: 0 0 0 3px ${({ theme }) => theme.accentSoft}; }
  ${({ $busy }) => $busy && css`opacity: .6; pointer-events: none;`}`

export const BoxIcon = styled.span`
  font-size: 34px; line-height: 1.3; color: ${({ theme }) => theme.accent};
  & .icon { width: 34px; height: 34px; }`

export const Hint = styled.small`color: ${({ theme }) => theme.muted};`

export const Msg = styled.p`
  margin-top: 14px; padding: 12px 16px; border-radius: 14px;
  background: color-mix(in srgb, ${({ theme }) => theme.green} 9%,
    ${({ theme }) => theme.panel});
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.green} 35%, transparent);`
