import Icon from './icons/Icon.jsx'
import { ToastsWrap, Toast } from './Toasts.styles.js'

export default function Toasts({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <ToastsWrap role="status" aria-live="polite">
      {toasts.map(t => (
        <Toast key={t.id} $kind={t.kind} title="סגירה"
               aria-label={'סגירת ההודעה: ' + t.text}
               onClick={() => onDismiss(t.id)}>
          <Icon name={t.kind === 'error' ? 'x' : t.kind === 'info' ? 'info' : 'check'} size={16} /> {t.text}
        </Toast>
      ))}
    </ToastsWrap>
  )
}
