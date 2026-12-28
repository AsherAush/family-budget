import styled from 'styled-components'
export const Muted = styled.span`color: ${({theme})=>theme.muted};`
export const Pos = styled.span`color: ${({theme})=>theme.green}; font-variant-numeric: tabular-nums;`
export const Neg = styled.span`color: ${({theme})=>theme.red}; font-variant-numeric: tabular-nums;`
export const Amount = styled.span`font-variant-numeric: tabular-nums;
  color: ${({theme,$tone}) => $tone==='pos' ? theme.green : $tone==='neg' ? theme.red : 'inherit'};`
export const ErrorText = styled.p`color: ${({theme})=>theme.red}; margin-top: 10px;`
export const ErrorBanner = styled.p`
  color: ${({theme})=>theme.red};
  background: color-mix(in srgb, ${({theme})=>theme.red} 8%, ${({theme})=>theme.panel});
  border: 1px solid color-mix(in srgb, ${({theme})=>theme.red} 35%, transparent);
  padding: 12px 16px; border-radius: 14px;`
export const SectionTitle = styled.h2`display: flex; align-items: center; gap: 8px;`
export const EmptyState = styled.div`
  text-align: center; color: ${({theme})=>theme.muted}; padding: 32px 18px;
  line-height: 1.8; font-size: 15.5px;`
