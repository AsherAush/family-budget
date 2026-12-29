import styled, { css } from 'styled-components'
import { Card } from './ui/Card.jsx'

export const InsightsSection = styled.section`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
`

/** Lead story: one headline, totals subline, CTA row. */
export const LeadStory = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
  border-inline-start: 5px solid ${({ theme, $tone }) =>
    $tone === 'good' ? theme.income
      : $tone === 'bad' ? theme.expense : theme.accent};
`
export const LeadEyebrow = styled.span`
  color: ${({ theme }) => theme.muted}; font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
`
export const LeadHeadline = styled.h2`
  margin: 0; font-size: 26px; line-height: 1.4; font-weight: 800;
  @media ${({ theme }) => theme.media.sm} { font-size: 21px; }
`
export const LeadSubline = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted};
  font-variant-numeric: tabular-nums;
`
export const LeadActions = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
  margin-top: ${({ theme }) => theme.spacing[2]};
`

export const InsightGrid = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
`
export const InsightCard = styled.article`
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadowSm};
  padding: ${({ theme }) => theme.spacing[5]};
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  align-content: start;
  ${({ $gauge }) => $gauge && css`justify-items: start;`}
`
export const InsightLabel = styled.h3`
  margin: 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 600;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
`
export const InsightSub = styled.span`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  line-height: 1.6;
`
export const InsightValue = styled.strong`
  font-size: ${({ $small }) => ($small ? '22px' : '28px')};
  font-weight: 700; line-height: 1.35;
  font-variant-numeric: tabular-nums;
  ${({ theme, $neg }) => $neg && css`color: ${theme.expense};`}
`
export const CardCta = styled.div`
  margin-top: auto; padding-top: ${({ theme }) => theme.spacing[1]};
  button { min-height: 40px; padding-inline: ${({ theme }) => theme.spacing[2]}; }
`

export const CompareRow = styled.div`
  display: grid; gap: 2px;
  padding-block: ${({ theme }) => theme.spacing[2]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  &:last-of-type { border-bottom: none; }
`
export const ChangeBadge = styled.span`
  font-size: ${({ theme }) => theme.typography.bodySm.size}; font-weight: 700;
  font-variant-numeric: tabular-nums;
  display: inline-flex; align-items: center; gap: 4px; flex-wrap: wrap;
  color: ${({ theme, $tone }) =>
    $tone === 'good' ? theme.income
      : $tone === 'bad' ? theme.expense : theme.muted};
`

export const Gauge = styled.div`
  width: 104px; height: 104px; border-radius: 50%;
  display: grid; place-items: center; position: relative;
  &::before {
    content: ""; position: absolute; inset: 0; border-radius: 50%;
    background: conic-gradient(${({ theme }) => theme.warning}
      calc(${({ $percent }) => $percent || 0} * 1%), ${({ theme }) => theme.track} 0);
    -webkit-mask: radial-gradient(farthest-side, transparent 62%, #000 63%);
            mask: radial-gradient(farthest-side, transparent 62%, #000 63%);
  }
`
export const GaugeValue = styled.strong`
  font-size: 24px; font-weight: 700; line-height: 1.35;
  font-variant-numeric: tabular-nums;
`

export const HighlightList = styled.ul`
  list-style: none; padding: 0; margin: 0; display: grid;
`
export const HighlightItem = styled.li`
  display: flex; align-items: center; justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
  padding-block: ${({ theme }) => theme.spacing[2]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  &:last-child { border-bottom: none; }
  strong { font-variant-numeric: tabular-nums; white-space: nowrap; }
`

export const MoversPanel = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
`
export const MoversTitle = styled.h3`
  margin: 0; display: inline-flex; align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`
export const MoversList = styled.ul`
  list-style: none; padding: 0; margin: 0; display: grid;
`
export const MoverItem = styled.li`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[1]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:last-child { border-bottom: none; }
  button { min-height: 40px; }
`
export const MoverName = styled.span`
  flex: 1; font-weight: 600; min-width: 140px;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
`
export const MoverAmounts = styled.span`
  color: ${({ theme }) => theme.muted};
  font-variant-numeric: tabular-nums; white-space: nowrap;
`
