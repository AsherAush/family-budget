import styled, { css } from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'

export const DangerPanel = styled(Card)`
  border-color: color-mix(in srgb, ${({ theme }) => theme.red} 35%, transparent);
  @media (max-width: 820px) { padding: 19px; }`
export const Intro = styled.p`color: ${({ theme }) => theme.muted};`
export const DangerActions = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px; margin-top: 16px;`
export const DangerButton = styled(Button)`
  display: grid; gap: 5px; justify-items: center; text-align: center;
  padding: 20px 16px; font-size: 16px; font-weight: 700;
  color: ${({ theme }) => theme.red};
  border: 1.5px dashed color-mix(in srgb, ${({ theme }) => theme.red} 50%, transparent);
  background: ${({ theme }) => theme.panel}; border-radius: 16px;
  small { color: ${({ theme }) => theme.muted}; font-weight: 400; font-size: 13px; }
  .icon { margin-inline-end: 0; }
  &:hover { background: color-mix(in srgb, ${({ theme }) => theme.red} 8%,
    ${({ theme }) => theme.panel}); }
  ${({ theme, $strong }) => $strong && css`
    color: #fff; border-style: solid; border-color: ${theme.redStrong};
    background: ${theme.redStrong};
    small { color: rgba(255, 255, 255, .92); }
    &:hover, &:active { background: color-mix(in srgb, ${theme.redStrong} 88%, #000); }`}`
export const UploadMsg = styled.p`
  margin-top: 14px; padding: 12px 16px; border-radius: 14px;
  background: color-mix(in srgb, ${({ theme }) => theme.green} 9%,
    ${({ theme }) => theme.panel});
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.green} 35%, transparent);`
