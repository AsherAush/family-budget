import styled, { css, keyframes } from 'styled-components'
import { Button } from '../../components/ui/Button.jsx'

const revealUp = keyframes`
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }`

export const Hero = styled(Button)`
  display: grid; gap: 6px; justify-items: center; text-align: center;
  padding: 44px 28px; border-radius: 24px; border: none;
  background: ${({theme})=>theme.accentStrong}; color: #fff; width: 100%;
  box-shadow: 0 1px 2px ${({theme})=>theme.shadow},
    0 4px 16px color-mix(in srgb, ${({theme})=>theme.accent} 28%, transparent);
  transition: background .15s ease, box-shadow .15s ease;
  animation: ${revealUp} .25s ease both;
  &:hover {
    background: color-mix(in srgb, ${({theme})=>theme.accentStrong} 90%, #000);
    box-shadow: 0 2px 4px ${({theme})=>theme.shadow},
      0 8px 24px color-mix(in srgb, ${({theme})=>theme.accent} 34%, transparent);
  }
  @media (max-width: 820px) { padding: 34px 20px; border-radius: 20px; }
`
export const HeroLabel = styled.span`font-size: 15px; font-weight: 600; opacity: .92;`
export const HeroAmount = styled.strong`
  font-size: 56px; font-weight: 700; line-height: 1.25;
  ${({$neg}) => $neg && css`color: #fce8e6;`}
  @media (max-width: 820px) { font-size: 44px; }
`
export const HeroSub = styled.span`opacity: .92; font-size: 15px;`
