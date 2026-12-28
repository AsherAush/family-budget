import Icon from './icons/Icon.jsx'

export default function Toasts({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map(t => (
        <button key={t.id} className={'toast ' + t.kind} onClick={() => onDismiss(t.id)}>
          <Icon name={t.kind === 'error' ? 'x' : t.kind === 'info' ? 'info' : 'check'} size={16} /> {t.text}
        </button>
      ))}
    </div>
  )
}
