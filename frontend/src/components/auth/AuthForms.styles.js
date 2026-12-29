import styled from 'styled-components'
import { Input } from '../ui/fields.js'

export const AuthForm = styled.form`
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  margin-top: ${({ theme }) => theme.spacing[3]};
  text-align: start;
`
export const EmailField = styled.div`
  display: grid; gap: ${({ theme }) => theme.spacing[2]};
`
export const EmailLabel = styled.label`
  font-weight: 600;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  color: ${({ theme }) => theme.text};
`
export const EmailInput = styled(Input)`
  width: 100%; min-height: 48px;
  padding: 12px 16px; border-radius: ${({ theme }) => theme.radii.md};
`
export const FormTitle = styled.h2`
  margin: ${({ theme }) => theme.spacing[2]} 0 0;
  font-size: 22px; font-weight: 700;
  color: ${({ theme }) => theme.text};
`
export const Notice = styled.p`
  margin: 0; padding: ${({ theme }) => theme.spacing[3]} ${({ theme }) => theme.spacing[4]};
  border-radius: ${({ theme }) => theme.radii.md}; line-height: 1.7;
  text-align: start;
  font-size: ${({ theme }) => theme.typography.bodySm.size};
  color: ${({ theme }) => theme.text};
  background: ${({ theme }) => theme.accentSoft};
  border: 1px solid color-mix(in srgb, ${({ theme }) => theme.accent} 30%, transparent);
`
export const SuccessText = styled.p`
  margin: 0; color: ${({ theme }) => theme.income}; font-weight: 600;
  line-height: 1.7;
`
