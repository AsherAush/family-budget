import styled, { keyframes } from 'styled-components'
import { Muted } from './text.js'

export const SkeletonWrap = styled.div`display: grid; gap: 22px;`
export const KpiGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 14px;`
export const CatGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr)); gap: 16px;
  @media (max-width: 640px) { grid-template-columns: 1fr; }`

const pulse = keyframes`0%, 100% { opacity: 1; } 50% { opacity: .55; }`
export const Skeleton = styled.div`
  height: ${({ $height }) => $height};
  border-radius: ${({ theme }) => theme.radius};
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.panel};
  animation: ${pulse} 1.2s ease-in-out infinite;`

export const CenterMuted = styled(Muted).attrs({ as: 'p' })`text-align: center;`
