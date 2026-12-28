import styled, { keyframes } from 'styled-components'
import { Input } from '../../components/ui/fields.js'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const QuickForm = styled.form`
  display: flex; gap: 8px; flex-wrap: wrap; align-items: center;
  padding: 16px; border-radius: ${({theme})=>theme.radius};
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  box-shadow: 0 1px 2px ${({theme})=>theme.shadow},
    0 1px 6px color-mix(in srgb, ${({theme})=>theme.shadow} 55%, transparent);
  animation: ${revealUp} .25s ease both;
`
export const SelectWrap = styled.div`flex: 1 1 160px; min-width: 0;`
export const AmountInput = styled(Input)`width: 130px;`
export const NoteInput = styled(Input)`flex: 1; min-width: 130px;`
