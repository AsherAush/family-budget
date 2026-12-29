import styled, { css, keyframes } from 'styled-components'

const pulse = keyframes`0%, 100% { opacity: 1; } 50% { opacity: .55; }`

export const SkeletonBlock = styled.div`
  width: ${({ $width }) => $width || '100%'};
  height: ${({ $height }) => $height || '16px'};
  border-radius: ${({ theme, $variant }) =>
    $variant === 'circle' ? '50%' : $variant === 'text' ? theme.radii.sm : theme.radii.xl};
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel2};
  animation: ${pulse} 1.2s ease-in-out infinite;
  ${({ $variant }) => $variant === 'circle' && css`flex: none;`}
`
