import styled from 'styled-components'
import { Button } from './ui/Button.jsx'
import { Input } from './ui/fields.js'

export const Topbar = styled.header`
  position: sticky; top: 0; z-index: 20; display: grid; gap: 10px;
  padding: 12px 22px 10px; background: ${({theme})=>theme.topbar};
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid ${({theme})=>theme.border};
  @media (max-width: 820px) { padding: 10px 14px; }
`
export const TopbarRow = styled.div`
  display: flex; align-items: center; gap: 18px;
  justify-content: space-between; flex-wrap: wrap;
  @media (max-width: 820px) { justify-content: center; gap: 10px; }
`
export const Brand = styled.div`
  display: flex; align-items: center; gap: 10px;
  h1 { color: ${({theme})=>theme.text}; }
  @media (max-width: 820px) { h1 { font-size: 19px; } }
`
export const LogoSmall = styled.span`
  font-size: 27px; line-height: 1.2;
  .icon { width: 24px; height: 24px; }
`
export const MonthNav = styled.div`display: flex; align-items: center; gap: 10px;`
export const MonthLabel = styled.strong`
  font-size: 17px; font-weight: 700; min-width: 110px; text-align: center;
  @media (max-width: 820px) { min-width: 0; font-size: 16px; }
`
export const MonthButton = styled(Button)`
  width: 38px; height: 38px; padding: 0; font-size: 21px;
  line-height: 1.2; border-radius: 50%; color: ${({theme})=>theme.muted};
  display: inline-flex; align-items: center; justify-content: center;
  &:hover { color: ${({theme})=>theme.text}; }
`
export const MonthInput = styled(Input)`
  color-scheme: inherit;
  @media (max-width: 820px) { max-width: 132px; padding: 7px 8px; }
`
export const TopbarActions = styled.div`display: flex; align-items: center; gap: 10px;`
