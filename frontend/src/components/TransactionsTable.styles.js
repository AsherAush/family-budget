import styled from 'styled-components'

export const Actions = styled.span`
  display: inline-flex; gap: ${({ theme }) => theme.spacing[2]}; flex-wrap: wrap;
  & > button { min-height: 44px; }
`
/* The table scrolls inside its own box; the page never scrolls sideways. */
export const TableScroll = styled.div`
  overflow-x: auto; max-width: 100%; min-width: 0;
  -webkit-overflow-scrolling: touch;
`
export const TxTable = styled.table`
  width: 100%; min-width: 620px; border-collapse: collapse;
  .visually-hidden-caption {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); white-space: nowrap;
  }
  & th {
    text-align: start; color: ${({ theme }) => theme.muted};
    font-size: ${({ theme }) => theme.typography.bodySm.size};
    font-weight: 600;
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
    border-bottom: 1px solid ${({ theme }) => theme.border};
    white-space: nowrap;
  }
  & td {
    padding: ${({ theme }) => theme.spacing[2]} ${({ theme }) => theme.spacing[3]};
    border-bottom: 1px solid ${({ theme }) => theme.rowBorder};
    vertical-align: middle;
  }
  & tbody tr:hover td { background: ${({ theme }) => theme.rowHover}; }
`
