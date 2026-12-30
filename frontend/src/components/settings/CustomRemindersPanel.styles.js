import styled from 'styled-components'

export const List = styled.ul`
  display: grid; gap: 8px; margin: 0; padding: 0; list-style: none;
`
export const Item = styled.li`
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
  input[type='checkbox'] { width: 18px; height: 18px; accent-color: ${({ theme }) => theme.accent}; }
`
export const Field = styled.label`
  display: grid; gap: 4px; font-size: 0.9em;
`
export const TextInput = styled.input`
  flex: 1; min-width: 220px; padding: 8px 12px; border-radius: 10px;
  border: 1px solid ${({ theme }) => theme.border};
  background: ${({ theme }) => theme.surface};
  color: ${({ theme }) => theme.text}; font: inherit;
`
