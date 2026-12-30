import styled from 'styled-components'

export const Intro = styled.section`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  align-content: center; text-align: start;
  max-width: 560px;
`
export const Kicker = styled.p`
  margin: 0; font-weight: 700;
  color: ${({ theme }) => theme.accentText};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const Headline = styled.h2`
  margin: 0; font-size: clamp(30px, 4.5vw, 44px);
  font-weight: 800; line-height: 1.2;
  color: ${({ theme }) => theme.text};
`
export const Subline = styled.p`
  margin: 0; line-height: 1.7;
  color: ${({ theme }) => theme.muted};
`
export const Features = styled.ul`
  list-style: none; margin: 0; padding: 0;
  display: grid; gap: ${({ theme }) => theme.spacing[3]};
  @media (min-width: 1100px) { grid-template-columns: 1fr 1fr; }
`
export const Feature = styled.li`
  display: flex; gap: ${({ theme }) => theme.spacing[3]};
  align-items: flex-start;
  padding: ${({ theme }) => theme.spacing[4]};
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.lg};
`
export const FeatureIcon = styled.span`
  flex: none; width: 40px; height: 40px;
  display: grid; place-items: center;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.accentSoft};
  color: ${({ theme }) => theme.accentText};
  .icon { margin: 0 !important; }
`
export const FeatureTitle = styled.h3`
  margin: 0 0 4px; font-size: 16px; font-weight: 700;
  color: ${({ theme }) => theme.text};
`
export const FeatureText = styled.p`
  margin: 0; line-height: 1.55;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
`
export const TrustRow = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
`
export const TrustItem = styled.p`
  margin: 0; display: flex; align-items: center; gap: 8px;
  color: ${({ theme }) => theme.muted};
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  .icon { margin: 0 !important; flex: none; }
`
