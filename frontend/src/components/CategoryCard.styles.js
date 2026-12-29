import styled from 'styled-components'
import { Card } from './ui/Card.jsx'
import { Input } from './ui/fields.js'

export const Root = styled(Card)`
  overflow: hidden; min-width: 0;
  .visually-hidden-caption {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
`
export const Header = styled.header`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  padding: ${({ theme }) => theme.spacing[4]} ${({ theme }) => theme.spacing[5]};
  border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
`
export const CatIcon = styled.span`
  width: 40px; height: 40px; flex: none;
  display: grid; place-items: center; border-radius: ${({ theme }) => theme.radii.md};
  color: ${({ $color, theme }) => $color || theme.accent};
  background: color-mix(in srgb,
    ${({ $color, theme }) => $color || theme.accent} 13%,
    ${({ theme }) => theme.panel});
  & svg, & .icon { width: 20px; height: 20px; margin-inline-end: 0; }
`
export const Title = styled.h3`
  flex: 1; min-width: 0; overflow-wrap: anywhere;
`
export const Total = styled.strong`
  font-size: 18px; white-space: nowrap; font-variant-numeric: tabular-nums;
  color: ${({ theme, $muted }) => ($muted ? theme.muted : theme.text)};
`
/* td padding/border for every subcategory + inline-add row in the card */
export const Table = styled.table`
  width: 100%;
  & td {
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[5]};
    border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
  }
  @media ${({ theme }) => theme.media.sm} {
    & td { padding-inline: ${({ theme }) => theme.spacing[3]}; }
  }
`
export const Footer = styled.form`
  display: flex; align-items: end; flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[2]};
  padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  & > button { min-height: 44px; }
`
export const NewSubLabel = styled.label`
  flex: 1 1 100%;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  font-weight: 600; color: ${({ theme }) => theme.muted};
`
export const NewSubInput = styled(Input)`
  flex: 1; min-width: 0; min-height: 44px;
  border-style: dashed; background: transparent;
  &::placeholder { color: ${({ theme }) => theme.muted}; }
`
