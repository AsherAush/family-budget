import styled, { keyframes } from 'styled-components'
import { Button } from './Button.jsx'

const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`
const riseIn = keyframes`
  from { opacity: 0; transform: translateY(10px) scale(.99); }
  to { opacity: 1; transform: none; }`

export const DialogBackdrop = styled.div`
  position: fixed; inset: 0;
  z-index: ${({ theme }) => theme.zIndex.dialog};
  display: grid; place-items: center;
  padding: 18px; overflow-y: auto;
  background: ${({ theme }) => theme.overlay};
  animation: ${fadeIn} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easeOut} both;
`
export const DialogPanel = styled.div`
  width: min(${({ $width }) => $width || '440px'}, 100%);
  display: grid; gap: ${({ theme }) => theme.spacing[4]};
  padding: ${({ theme }) => theme.spacing[6]};
  background: ${({ theme }) => theme.panel};
  color: ${({ theme }) => theme.text};
  border: 1px solid ${({ theme }) => theme.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  box-shadow: ${({ theme }) => theme.shadowLg};
  animation: ${riseIn} ${({ theme }) => theme.motion.base} ${({ theme }) => theme.motion.easeOut} both;
  &:focus { outline: none; }
  @media ${({ theme }) => theme.media.sm} { padding: 19px; }
`
export const DialogHead = styled.div`
  display: flex; align-items: flex-start; justify-content: space-between;
  gap: ${({ theme }) => theme.spacing[3]};
`
export const DialogTitle = styled.h2`
  display: flex; align-items: center; gap: ${({ theme }) => theme.spacing[2]};
  margin-bottom: 0;
`
export const DialogDescription = styled.p`
  color: ${({ theme }) => theme.muted}; line-height: 1.7; white-space: pre-line;
`
export const DialogClose = styled(Button)`
  flex: none; width: 38px; height: 38px; min-height: 38px; padding: 0;
  border-color: transparent; background: transparent; color: ${({ theme }) => theme.muted};
  .icon { margin: 0; }
  &:hover:not(:disabled) { background: ${({ theme }) => theme.hover}; color: ${({ theme }) => theme.text}; }
`
export const DialogFooter = styled.div`
  display: flex; justify-content: flex-end; flex-wrap: wrap;
  gap: ${({ theme }) => theme.spacing[3]};
  margin-top: ${({ theme }) => theme.spacing[2]};
`
