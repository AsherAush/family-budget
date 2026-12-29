import styled from 'styled-components'

const Track = styled.div`
  height: ${({ $height }) => $height || '8px'};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.track}; overflow: hidden;
`
const toneColor = (theme, $tone) => ({
  income: theme.income, expense: theme.expense, saving: theme.saving,
  warning: theme.warning, error: theme.error, accent: theme.accent,
}[$tone])
const Fill = styled.i`
  display: block; height: 100%;
  border-radius: ${({ theme }) => theme.radii.pill};
  width: ${({ $percent }) => Math.min(100, Math.max(0, $percent || 0))}%;
  background: ${({ theme, $color, $tone }) => $color || toneColor(theme, $tone) || theme.warning};
  transition: width ${({ theme }) => theme.motion.slow} ${({ theme }) => theme.motion.easeOut};
`

/**
 * Progress bar: percent 0-100 (clamped for display). Color via explicit
 * `color` (e.g. category color) or semantic `tone`; label names it for
 * screen readers, valueText overrides the announced value.
 */
export default function ProgressBar({ percent, color, tone, height, label = 'התקדמות', valueText }) {
  const value = Math.min(100, Math.max(0, Math.round(percent || 0)))
  return (
    <Track $height={height} role="progressbar" aria-label={label}
           aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}
           aria-valuetext={valueText}>
      <Fill $percent={percent} $color={color} $tone={tone} />
    </Track>
  )
}
