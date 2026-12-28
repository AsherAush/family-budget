import styled from 'styled-components'
import { Input } from '../ui/fields.js'
import { Muted } from '../ui/text.js'

export const Toolbar = styled.div`
  display: flex; gap: 10px; flex-wrap: wrap; align-items: center; margin-bottom: 12px;`

export const SearchInput = styled(Input)`
  flex: 1; min-width: 220px; padding: 11px 16px; border-radius: 99px;
  @media (max-width: 640px) { min-width: 100%; }`

export const SortWrap = styled.div`min-width: 150px;`

export const FilterInfo = styled(Muted).attrs({ as: 'p' })`
  font-size: 13.5px; margin-bottom: 8px;`
