import styled, { css } from 'styled-components'

export const Wrap = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  justify-items: center; text-align: center;
  padding: 28px 18px; border-radius: ${({ theme }) => theme.radii.xl};
  color: ${({ theme }) => theme.text};
  background: color-mix(in srgb, ${({ theme }) => theme.error} 6%, ${({ theme }) => theme.panel});
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.error} 35%, transparent);
  ${({ $compact, theme }) => $compact && css`
    display: flex; align-items: center; justify-content: space-between;
    gap: ${theme.spacing[3]}; text-align: start;
    padding: ${theme.spacing[3]} ${theme.spacing[4]};
    border-radius: ${theme.radii.lg}; flex-wrap: wrap;
  `}
`
export const Title = styled.strong`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  color: ${({ theme }) => theme.error};
  font-size: ${({ theme }) => theme.typography.body.size};
`
export const Message = styled.p`
  color: ${({ theme }) => theme.muted}; margin: 0; line-height: 1.6;
`
export const TextBlock = styled.div`display: grid; gap: 4px;`
