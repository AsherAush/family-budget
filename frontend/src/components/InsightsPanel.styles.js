import styled, { css, keyframes } from 'styled-components'
import { Card } from './ui/Card.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`
const reveal = css`
  animation: ${revealUp} .25s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }`

export const InsightsSection = styled.section`display: grid; gap: 16px;`
export const InsightsTitle = styled.h2`margin: 0; font-size: 21px;`
export const InsightGrid = styled.div`
  display: grid; grid-template-columns: repeat(auto-fit, minmax(215px, 1fr)); gap: 14px;
  & > *:nth-child(2) { animation-delay: .04s; }
  & > *:nth-child(3) { animation-delay: .08s; }
  & > *:nth-child(4) { animation-delay: .12s; }
  & > *:nth-child(5) { animation-delay: .16s; }
  & > *:nth-child(6) { animation-delay: .2s; }
  & > *:nth-child(7) { animation-delay: .24s; }`

const tones = {
  green: css`border-inline-start: 4px solid ${({ theme }) => theme.green};`,
  rose: css`border-inline-start: 4px solid ${({ theme }) => theme.red};`,
  blue: css`border-inline-start: 4px solid ${({ theme }) => theme.blue};`,
  violet: css`border-inline-start: 4px solid ${({ theme }) => theme.accent};`,
}
export const InsightCard = styled.article`
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radius};
  box-shadow: 0 1px 2px ${({ theme }) => theme.shadow},
    0 1px 6px color-mix(in srgb, ${({ theme }) => theme.shadow} 55%, transparent);
  padding: 20px; display: grid; gap: 7px; align-content: start;
  transition: box-shadow .18s ease;
  &:hover { box-shadow: 0 2px 4px ${({ theme }) => theme.shadow},
    0 6px 18px color-mix(in srgb, ${({ theme }) => theme.shadow} 70%, transparent); }
  ${({ $tone }) => tones[$tone] || ''}
  ${({ $gauge }) => $gauge && css`justify-items: start;`}
  ${reveal}`
export const InsightLabel = styled.span`
  color: ${({ theme }) => theme.muted}; font-size: 14px; font-weight: 600;`
export const InsightSub = styled.span`
  color: ${({ theme }) => theme.muted}; font-size: 13px;`
export const InsightValue = styled.strong`
  font-size: ${({ $name }) => ($name ? '20px' : '27px')}; font-weight: 700;
  line-height: ${({ $name }) => ($name ? '1.45' : '1.35')};
  ${({ theme, $neg }) => $neg && css`color: ${theme.red};`}
  @media (max-width: 640px) { font-size: ${({ $name }) => ($name ? '20px' : '23px')}; }`

export const ChangeBadge = styled.span`
  font-size: 13.5px; font-weight: 700; white-space: nowrap;
  font-variant-numeric: tabular-nums;
  color: ${({ theme, $tone }) =>
    $tone === 'good' ? theme.green : $tone === 'bad' ? theme.red : theme.muted};`

export const Gauge = styled.div`
  width: 104px; height: 104px; border-radius: 50%;
  display: grid; place-items: center; position: relative;
  &::before {
    content: ""; position: absolute; inset: 0; border-radius: 50%;
    background: conic-gradient(${({ theme }) => theme.amber}
      calc(${({ $percent }) => $percent || 0} * 1%), ${({ theme }) => theme.track} 0);
    -webkit-mask: radial-gradient(farthest-side, transparent 62%, #000 63%);
            mask: radial-gradient(farthest-side, transparent 62%, #000 63%);
  }`
export const GaugeValue = styled.strong`
  font-size: 24px; font-weight: 700; line-height: 1.35;
  @media (max-width: 640px) { font-size: 23px; }`

export const MoversPanel = styled(Card)`
  ${reveal}
  @media (max-width: 820px) { padding: 19px; }`
export const MoversList = styled.ul`
  list-style: none; padding: 0; display: grid; gap: 2px;`
export const MoverItem = styled.li`
  display: flex; align-items: center; gap: 14px; padding: 10px 6px;
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:last-child { border-bottom: none; }`
export const MoverName = styled.span`flex: 1; font-weight: 600; min-width: 150px;`
