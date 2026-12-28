import styled, { keyframes } from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Card } from './ui/Card.jsx'
import { Input } from './ui/fields.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const RecurringPanelCard = styled(Card)`
  animation: ${revealUp} .25s ease both;
  @media (prefers-reduced-motion: reduce) { animation: none; }
  @media (max-width: 820px) { padding: 19px; }`
export const PanelHead = styled.div`
  display: flex; justify-content: space-between; align-items: center;
  gap: 12px; flex-wrap: wrap;`
export const PanelTitle = styled.h2`margin: 0;`
export const Intro = styled.p`color: ${({ theme }) => theme.muted};`

export const RecurringList = styled.ul`
  list-style: none; padding: 0; margin: 14px 0; display: grid;`
export const RecurringItem = styled.li`
  display: flex; align-items: center; gap: 14px; padding: 12px 6px;
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:hover { background: ${({ theme }) => theme.rowHover}; }`
export const RecurringName = styled.span`flex: 1; font-weight: 600; min-width: 160px;`
export const Note = styled.small`color: ${({ theme }) => theme.muted};`
export const RecurringAmount = styled.strong`
  font-weight: 700; font-variant-numeric: tabular-nums;
  color: ${({ theme, $type }) =>
    $type === 'income' ? theme.green : $type === 'saving' ? theme.blue : theme.red};`
export const DeleteButton = styled(Button)`
  padding: 5px 12px; color: ${({ theme }) => theme.muted}; font-size: 14px;
  &:hover { color: ${({ theme }) => theme.red};
    background: color-mix(in srgb, ${({ theme }) => theme.red} 9%, ${({ theme }) => theme.panel});
    border-color: color-mix(in srgb, ${({ theme }) => theme.red} 35%, transparent); }`

export const RecurringForm = styled.form`
  display: flex; gap: 8px; flex-wrap: wrap; align-items: center; margin-top: 14px;`
export const SelectWrap = styled.div`flex: 1 1 150px; min-width: 140px;`
export const AmountInput = styled(Input)`width: 110px;`
export const DayField = styled.label`
  display: flex; align-items: center; gap: 6px;
  color: ${({ theme }) => theme.muted}; font-size: 14px;`
export const DayInput = styled(Input)`width: 64px;`
