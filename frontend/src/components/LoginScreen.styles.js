import styled, { css } from 'styled-components'
import { Card } from './ui/Card.jsx'
import { Input } from './ui/fields.js'

export const Screen = styled.div`
  min-height: 100vh; min-height: 100dvh;
  display: grid; place-items: center;
  padding: ${({ theme }) => theme.spacing[5]};
  background:
    radial-gradient(560px 320px at 85% -5%, ${({ theme }) => theme.accentSoft}, transparent 70%),
    ${({ theme }) => theme.bg};
`
export const Layout = styled.main`
  width: min(1080px, 100%);
  display: grid; gap: ${({ theme }) => theme.spacing[6]};
  align-items: center; justify-items: center;
  grid-template-areas: "card" "intro";
  > :first-child { grid-area: intro; }
  > :last-child { grid-area: card; }
  @media (min-width: 900px) {
    grid-template-columns: 1.15fr 420px;
    grid-template-areas: "intro card";
    justify-items: stretch;
  }
`
export const LoginCard = styled(Card)`
  width: min(420px, 100%); text-align: center;
  padding: ${({ theme }) => theme.spacing[8]} ${({ theme }) => theme.spacing[6]};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadowMd};
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  justify-items: stretch;
`
export const Logo = styled.div`
  justify-self: center;
  width: 68px; height: 68px; border-radius: 20px;
  display: grid; place-items: center;
  background: ${({ theme }) => theme.heroBg};
  color: ${({ theme }) => theme.onAccent};
  box-shadow: ${({ theme }) => theme.shadowMd};
  .icon { margin: 0 !important; }
`
export const Title = styled.h1`
  margin: 0; font-size: 30px; font-weight: 800; line-height: 1.3;
  color: ${({ theme }) => theme.text};
`
export const Tagline = styled.p`
  margin: 0; color: ${({ theme }) => theme.muted};
`
export const Tabs = styled.div`
  display: grid; grid-template-columns: 1fr 1fr; gap: 4px;
  padding: 4px; margin-top: ${({ theme }) => theme.spacing[3]};
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.tabsBg};
`
export const Tab = styled.button`
  border: 0; cursor: pointer; font: inherit; font-weight: 700;
  min-height: 44px; padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: transparent; color: ${({ theme }) => theme.muted};
  transition: background ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing},
    color ${({ theme }) => theme.motion.fast} ${({ theme }) => theme.motion.easing};
  &:hover:not(:disabled) { color: ${({ theme }) => theme.text}; }
  &:disabled { opacity: .55; cursor: not-allowed; }
  ${({ $active, theme }) => $active && css`
    background: ${theme.panel}; color: ${theme.text};
    box-shadow: ${theme.shadowSm};
  `}
`
export const LoginForm = styled.form`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  margin-top: ${({ theme }) => theme.spacing[3]};
  text-align: start;
`
export const Field = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
`
export const FieldLabel = styled.label`
  font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  color: ${({ theme }) => theme.text};
`
export const LoginInput = styled(Input)`
  width: 100%; min-height: 48px;
  padding: 12px 16px; border-radius: ${({ theme }) => theme.radii.md};
`
export const FieldHint = styled.span`
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
