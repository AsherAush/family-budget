import styled from 'styled-components'
import { rowEnter } from './ui/layout.js'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'

export const RecurringPanelCard = styled(Card)`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
`
export const PanelHead = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: ${({ theme }) => theme.spacing[3]}; flex-wrap: wrap;
`
export const PanelTitle = styled.h2`
  margin: 0; display: inline-flex; align-items: center;
  gap: ${({ theme }) => theme.spacing[2]};
`
export const HeadActions = styled.div`
  display: flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
  button { min-height: 44px; }
`
export const Intro = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted}; line-height: 1.6;
`
export const GenerateScope = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const FormBox = styled.div`
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.panel2};
  padding: ${({ theme }) => theme.spacing[4]};
`
export const RecurringList = styled.ul`
  list-style: none; padding: 0; margin: 0; display: grid;
`
export const RecurringItem = styled.li`
  animation: ${rowEnter} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easeOut} both;
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[1]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:hover { background: ${({ theme }) => theme.rowHover}; }
  &:last-child { border-bottom: none; }
`
export const RecurringName = styled.span`
  flex: 1; font-weight: 600; min-width: 160px;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`
export const Note = styled.small`color: ${({ theme }) => theme.muted}; font-weight: 400;`
export const DayBadge = styled.span`
  color: ${({ theme }) => theme.muted}; white-space: nowrap;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const RecurringAmount = styled.strong`
  font-weight: 700; font-variant-numeric: tabular-nums; white-space: nowrap;
  color: ${({ theme, $type }) =>
    $type === 'income' ? theme.income
      : $type === 'saving' ? theme.saving : theme.expense};
`
export const DeleteButton = styled(Button)`
  min-width: 44px; min-height: 44px; padding: 8px 12px;
  color: ${({ theme }) => theme.muted};
  &:hover:not(:disabled) {
    color: ${({ theme }) => theme.expense};
    background: ${({ theme }) => theme.expenseSoft};
    border-color: color-mix(in srgb, ${({ theme }) => theme.expense} 35%, transparent);
  }
`
