import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import Icon from '../icons/Icon.jsx'
import {
  DialogBackdrop, DialogClose, DialogDescription, DialogFooter,
  DialogHead, DialogPanel, DialogTitle,
} from './Dialog.styles.js'

const FOCUSABLE =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), ' +
  'textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

/**
 * Modal dialog primitive: portal, focus trap, Esc, backdrop click,
 * close X, aria-modal + labelledby/describedby, focus restore to the
 * opener, body scroll lock. Esc first closes an open custom dropdown
 * (aria-expanded) inside the dialog, then the dialog itself.
 *
 * <Dialog open={open} onClose={close} title="עריכת תנועה" icon="edit"
 *         footer={<>…buttons…</>}>…</Dialog>
 * Set dismissible={false} while a save is in flight.
 */
export default function Dialog({
  open, onClose, title, icon, description, footer, width,
  dismissible = true, initialFocusRef, children,
}) {
  const panelRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    if (!open) return undefined
    const opener = document.activeElement
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const focusTarget = initialFocusRef?.current ||
      panelRef.current?.querySelector('[autofocus]') ||
      panelRef.current?.querySelector(FOCUSABLE) || panelRef.current
    focusTarget?.focus?.()
    return () => {
      document.body.style.overflow = previousOverflow
      opener?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = e => {
      if (e.key === 'Escape') {
        if (document.activeElement?.getAttribute?.('aria-expanded') === 'true') return
        if (dismissible) onClose?.()
        return
      }
      if (e.key !== 'Tab' || !panelRef.current) return
      const items = [...panelRef.current.querySelectorAll(FOCUSABLE)]
        .filter(el => el.offsetParent !== null || el === document.activeElement)
      if (!items.length) { e.preventDefault(); panelRef.current.focus(); return }
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose, dismissible])

  if (!open) return null
  return createPortal(
    <DialogBackdrop onMouseDown={e => {
      if (e.target === e.currentTarget && dismissible) onClose?.()
    }}>
      <DialogPanel ref={panelRef} $width={width} tabIndex={-1}
                   role="dialog" aria-modal="true"
                   aria-labelledby={title ? titleId : undefined}
                   aria-describedby={description ? descriptionId : undefined}>
        {(title || dismissible) && (
          <DialogHead>
            {title && (
              <DialogTitle id={titleId}>
                {icon && <Icon name={icon} size={20} />} {title}
              </DialogTitle>
            )}
            {dismissible && (
              <DialogClose type="button" aria-label="סגירה" onClick={onClose}>
                <Icon name="x" size={18} />
              </DialogClose>
            )}
          </DialogHead>
        )}
        {description && (
          <DialogDescription id={descriptionId}>{description}</DialogDescription>
        )}
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogPanel>
    </DialogBackdrop>,
    document.body,
  )
}
