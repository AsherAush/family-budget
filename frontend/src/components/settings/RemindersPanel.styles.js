import styled from 'styled-components'

export const Wrap = styled.div`
  display: grid; gap: 10px; justify-items: start;
  h3 { margin: 0; }
`
export const Row = styled.div`
  display: flex; align-items: center; gap: 12px; flex-wrap: wrap;
  label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
  input[type='checkbox'] { width: 18px; height: 18px; accent-color: ${({ theme }) => theme.accent}; }
`
export const TimeInput = styled.input`
  padding: 6px 10px; border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text}; font: inherit;
`
