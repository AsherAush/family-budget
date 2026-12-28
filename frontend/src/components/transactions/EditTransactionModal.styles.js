import styled, { css, keyframes } from 'styled-components'
import { Input } from '../ui/fields.js'

const pageEnter = keyframes`from { opacity: 0; } to { opacity: 1; }`

export const Backdrop = styled.div`
  position: fixed; inset: 0; z-index: 60; display: grid; place-items: center;
  padding: 18px; overflow-y: auto; background: rgba(32,33,36,.5);
  animation: ${pageEnter} .18s ease both;`

export const Modal = styled.form`
  width: min(440px, 100%); display: grid; gap: 13px; padding: 26px;
  background: ${({ theme }) => theme.panel};
  border: 1px solid ${({ theme }) => theme.border}; border-radius: 24px;
  box-shadow: 0 24px 64px ${({ theme }) => theme.shadow},
    0 2px 8px color-mix(in srgb, ${({ theme }) => theme.shadow} 55%, transparent);
  &:focus { outline: none; }`

export const Title = styled.h3`font-size: 20px;`

const fieldCss = css`
  display: grid; gap: 6px; color: ${({ theme }) => theme.muted};
  font-size: 14px; font-weight: 600;`
export const Field = styled.label`${fieldCss}`
export const SelectField = styled.div`${fieldCss}`

export const DateInput = styled(Input)`color-scheme: inherit;`

export const Actions = styled.div`
  display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px;`
