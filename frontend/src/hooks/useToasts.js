import { useCallback, useRef, useState } from 'react'

/** Tiny toast queue: notify(text, kind) -> auto-dismissing toast. */
export function useToasts() {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const notify = useCallback((text, kind = 'success') => {
    const id = ++idRef.current
    setToasts(list => [...list.slice(-3), { id, text, kind }])
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), 4200)
  }, [])
  const dismiss = useCallback(id => setToasts(list => list.filter(t => t.id !== id)), [])
  return { toasts, notify, dismiss }
}
