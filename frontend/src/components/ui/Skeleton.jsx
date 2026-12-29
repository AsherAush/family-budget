import { SkeletonBlock } from './Skeleton.styles.js'

/**
 * Loading placeholder block. Decorative (aria-hidden) — the container
 * announces loading via role="status"/aria-busy (see PageSkeleton).
 * variant: rect (default) | text | circle. Reduced-motion is handled
 * globally (animation collapses in GlobalStyle).
 */
export default function Skeleton({ width, height, variant = 'rect', className }) {
  return (
    <SkeletonBlock $width={width} $height={height} $variant={variant}
                   className={className} aria-hidden="true" />
  )
}
