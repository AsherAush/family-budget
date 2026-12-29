import styled, { css } from 'styled-components'

export const Wrap = styled.div`
  display: grid; gap: 8px; justify-items: center; text-align: center;
  padding: 28px 18px; border-radius: ${({ theme }) => theme.radius};
  color: ${({ theme }) => theme.text};
  background: color-mix(in srgb, ${({ theme }) => theme.red} 6%, ${({ theme }) => theme.panel});
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.red} 35%, transparent);
  ${({ $compact }) => $compact && css`
    display: flex; align-items: center; justify-content: space-between;
    gap: 12px; text-align: start; padding: 12px 16px; border-radius: 14px;
    flex-wrap: wrap;
  `}
`
export const Title = styled.strong`
  display: flex; align-items: center; gap: 8px;
  color: ${({ theme }) => theme.red}; font-size: 16px;
`
export const Message = styled.p`
  color: ${({ theme }) => theme.muted}; margin: 0; line-height: 1.6;
`
export const TextBlock = styled.div`display: grid; gap: 4px;`
