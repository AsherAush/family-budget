import styled from 'styled-components'
const Track = styled.div`height: ${({$height})=>$height||'8px'}; border-radius: 99px;
  background: ${({theme})=>theme.track}; overflow: hidden;`
const Fill = styled.i`display: block; height: 100%; border-radius: 99px;
  width: ${({$percent})=>Math.min(100, Math.max(0, $percent||0))}%;
  background: ${({theme,$color})=>$color||theme.amber}; transition: width .4s ease;`
/** Progress bar: percent 0-100 (clamped for display), color optional
    (theme color or hex), label names it for screen readers. */
export default function ProgressBar({ percent, color, height, label = 'התקדמות' }) {
  const value = Math.min(100, Math.max(0, Math.round(percent || 0)))
  return (
    <Track $height={height} role="progressbar" aria-label={label}
           aria-valuemin={0} aria-valuemax={100} aria-valuenow={value}>
      <Fill $percent={percent} $color={color} />
    </Track>
  )
}
