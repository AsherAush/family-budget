import styled from 'styled-components'
import { Muted } from './text.js'

export const SkeletonWrap = styled.div`display: grid; gap: 22px;`
export const KpiGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 14px;`
export const CatGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fill, minmax(330px, 1fr));
  gap: ${({ theme }) => theme.spacing[4]};
  @media ${({ theme }) => theme.media.sm} { grid-template-columns: 1fr; }`
export const CenterMuted = styled(Muted).attrs({ as: 'p' })`text-align: center;`
