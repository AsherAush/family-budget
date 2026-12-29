import styled, { css } from 'styled-components'

export const Bar = styled.header`
  position: sticky; top: 0;
  z-index: ${({ theme }) => theme.zIndex.header};
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[4]};
  min-height: 68px;
  padding: 10px 24px;
  background: ${({ theme }) => theme.topbar};
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid ${({ theme }) => theme.border};
  @media ${({ theme }) => theme.media.md} { padding: 8px 12px; min-height: 62px; gap: 8px; }
`

export const TitleWrap = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  min-width: 0;
`

/** Brand mark only where the sidebar is hidden (mobile). */
export const MobileLogo = styled.span`
  display: none;
  @media ${({ theme }) => theme.media.md} {
    flex: none; width: 36px; height: 36px;
    display: inline-flex; align-items: center; justify-content: center;
    border-radius: ${({ theme }) => theme.radii.md};
    background: ${({ theme }) => theme.heroBg};
    color: ${({ theme }) => theme.onAccent};
    .icon { margin: 0; }
  }
`

export const PageTitle = styled.h1`
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  &:focus { outline: none; }
  @media ${({ theme }) => theme.media.md} { font-size: 19px; }
`

export const BarActions = styled.div`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[3]};
  flex: none;
  /* With a workspace switcher, mobile gets a second full-width row
     (switcher + period picker) instead of squeezing the title. */
  ${({ $fullRow, theme }) => $fullRow && css`
    @media ${theme.media.md} {
      flex: 1 1 100%; justify-content: space-between;
    }
  `}
`

/** Reserves the period picker's height on period-less pages so the
    bar never jumps between pages. */
export const PeriodPlaceholder = styled.span`
  display: inline-block; width: 1px; height: 44px;
`
