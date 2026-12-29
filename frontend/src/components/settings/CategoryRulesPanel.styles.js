import styled from 'styled-components'

export const RulesHead = styled.div`
  h3 {
    margin: 0 0 ${({ theme }) => theme.spacing[2]};
    display: inline-flex; align-items: center;
    gap: ${({ theme }) => theme.spacing[2]};
  }
`
export const RuleList = styled.ul`
  list-style: none; padding: 0; margin: ${({ theme }) => theme.spacing[3]} 0 0;
  display: grid;
`
export const RuleItem = styled.li`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[1]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder}; flex-wrap: wrap;
  &:last-child { border-bottom: none; }
  button { min-height: 40px; }
`
export const RulePattern = styled.span`
  font-weight: 600; min-width: 140px; overflow-wrap: anywhere;
`
export const RuleTarget = styled.span`
  flex: 1; color: ${({ theme }) => theme.muted}; min-width: 160px;
  display: inline-flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  flex-wrap: wrap;
`
