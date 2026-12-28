import styled from 'styled-components'
const Track = styled.div`height: ${({$height})=>$height||'8px'}; border-radius: 99px;
  background: ${({theme})=>theme.track}; overflow: hidden;`
const Fill = styled.i`display: block; height: 100%; border-radius: 99px;
  width: ${({$percent})=>Math.min(100, Math.max(0, $percent||0))}%;
  background: ${({theme,$color})=>$color||theme.amber}; transition: width .4s ease;`
/** Progress bar: $percent 0-100, $color optional (theme color or hex). */
export default function ProgressBar({ percent, color, height }) {
  return <Track $height={height}><Fill $percent={percent} $color={color} /></Track>
}
