import { useRef, useState } from 'react'
import Icon from './icons/Icon.jsx'
import { Toast, ToastAction, ToastClose, ToastText, ToastsWrap } from './Toasts.styles.js'

/**
 * Toast stack. A toast may carry one action (undo): the countdown
 * pauses on hover/focus (useToasts.pause/resume), the action runs at
 * most once, and dismissing is an explicit close button — clicking
 * the toast body no longer dismisses, so an undo tap can't miss.
 */
function ToastItem({ toast, onDismiss, onPause, onResume }) {
  const [acting, setActing] = useState(false)
  const acted = useRef(false)
  const runAction = async () => {
    if (acted.current) return
    acted.current = true
    setActing(true)
    try { await toast.action.onAction() }
    finally { onDismiss(toast.id) }
  }
  return (
    <Toast
      $kind={toast.kind}
      onMouseEnter={() => onPause(toast.id)}
      onMouseLeave={() => onResume(toast.id)}
      onFocus={() => onPause(toast.id)}
      onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) onResume(toast.id) }}
    >
      <Icon name={toast.kind === 'error' ? 'x' : toast.kind === 'info' ? 'info' : 'check'} size={16} />
      <ToastText>{toast.text}</ToastText>
      {toast.action && (
        <ToastAction type="button" disabled={acting} onClick={runAction}>
          {acting ? 'משחזר…' : toast.action.label}
        </ToastAction>
      )}
      <ToastClose type="button" title="סגירה"
        aria-label={'סגירת ההודעה: ' + toast.text}
        onClick={() => onDismiss(toast.id)}>
        <Icon name="x" size={15} />
      </ToastClose>
    </Toast>
  )
}

export default function Toasts({ toasts, onDismiss, onPause, onResume }) {
  if (!toasts.length) return null
  return (
    <ToastsWrap role="status" aria-live="polite">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss}
          onPause={onPause} onResume={onResume} />
      ))}
    </ToastsWrap>
  )
}
