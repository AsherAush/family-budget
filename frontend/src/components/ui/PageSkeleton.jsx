import Icon from '../icons/Icon.jsx'
import Skeleton from './Skeleton.jsx'
import { CatGrid, CenterMuted, KpiGrid, SkeletonWrap } from './PageSkeleton.styles.js'

/** Shared page loading placeholder (KPI row + panel + cards),
    built on the Skeleton primitive. */
export default function PageSkeleton({ label = 'טוען…' }) {
  return (
    <SkeletonWrap role="status" aria-busy="true" aria-label={label}>
      <KpiGrid>{[1, 2, 3, 4, 5].map(i => <Skeleton key={i} height="104px" />)}</KpiGrid>
      <Skeleton height="240px" />
      <CatGrid>{[1, 2, 3].map(i => <Skeleton key={i} height="300px" />)}</CatGrid>
      <CenterMuted>{label} <Icon name="sparkles" size={16} /></CenterMuted>
    </SkeletonWrap>
  )
}
