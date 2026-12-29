import styled from 'styled-components'
import { Input } from '../ui/fields.js'
import { Muted } from '../ui/text.js'

export const Toolbar = styled.div`
  display: flex; gap: 10px; flex-wrap: wrap; align-items: center;
  & button { min-height: 40px; }`

export const SearchInput = styled(Input)`
  flex: 1; min-width: min(220px, 100%); min-height: 44px; padding: 11px 16px; border-radius: 99px;
  @media ${({ theme }) => theme.media.sm} { min-width: 100%; }`

export const SortWrap = styled.div`min-width: 150px;`

export const FilterInfo = styled(Muted).attrs({ as: 'p' })`
  font-size: ${({ theme }) => theme.typography.bodySm.size}; margin-bottom: 8px;`
