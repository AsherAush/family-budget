export default function Toasts({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map(t => (
        <button key={t.id} className={'toast ' + t.kind} onClick={() => onDismiss(t.id)}>
          {t.kind === 'error' ? '❌' : t.kind === 'info' ? 'ℹ️' : '✅'} {t.text}
        </button>
      ))}
    </div>
  )
}
