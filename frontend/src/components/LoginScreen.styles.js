import styled from 'styled-components'
import { Card } from './ui/Card.jsx'
import { Input } from './ui/fields.js'

export const Screen = styled.div`
  min-height: 100vh; display: grid; place-items: center; padding: 20px;
`
export const LoginCard = styled(Card)`
  width: min(400px, 100%); text-align: center;
  padding: 44px 36px; border-radius: 24px;
`
export const Logo = styled.div`
  font-size: 44px; line-height: 1.2;
  .icon { width: 40px; height: 40px; }
`
export const Title = styled.h1`
  font-size: 30px; font-weight: 700; margin: 10px 0 6px;
  color: ${({theme})=>theme.text};
`
export const LoginForm = styled.form`display: grid; gap: 12px; margin-top: 24px;`
export const LoginInput = styled(Input)`
  padding: 13px 16px; text-align: center; border-radius: 14px;
`
