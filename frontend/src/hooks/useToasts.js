import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Toast queue: notify(text, kind, options?) -> auto-dismissing toast.
 * options.action = { label, onAction } adds an action button (undo);
 * action toasts stay longer (9s vs 4.2s) and every toast pauses its
 * countdown while hovered or focused, so the action stays reachable.
 */
export function useToasts() {
  const [toasts, setToasts] = useState([])
  const idRef = useRef(0)
  const timers = useRef(new Map())

  const dismiss = useCallback(id => {
    const entry = timers.current.get(id)
    if (entry) { clearTimeout(entry.timer); timers.current.delete(id) }
    setToasts(list => list.filter(t => t.id !== id))
  }, [])

  const arm = useCallback((id, ms) => {
    const timer = setTimeout(() => dismiss(id), ms)
    timers.current.set(id, { timer, remaining: ms, startedAt: Date.now() })
  }, [dismiss])

  const notify = useCallback((text, kind = 'success', options = {}) => {
    const id = ++idRef.current
    const duration = options.duration ?? (options.action ? 9000 : 4200)
    setToasts(list => {
      // Toasts pushed out of the queue lose their timers too.
      list.slice(0, -3).forEach(t => {
        const entry = timers.current.get(t.id)
        if (entry) { clearTimeout(entry.timer); timers.current.delete(t.id) }
      })
      return [...list.slice(-3), { id, text, kind, action: options.action }]
    })
    arm(id, duration)
    return id
  }, [arm])

  const pause = useCallback(id => {
    const entry = timers.current.get(id)
    if (!entry || !entry.timer) return
    clearTimeout(entry.timer)
    entry.remaining = Math.max(entry.remaining - (Date.now() - entry.startedAt), 600)
    entry.timer = null
  }, [])

  const resume = useCallback(id => {
    const entry = timers.current.get(id)
    if (!entry || entry.timer) return
    arm(id, entry.remaining)
  }, [arm])

  useEffect(() => () => {
    timers.current.forEach(entry => clearTimeout(entry.timer))
    timers.current.clear()
  }, [])

  return { toasts, notify, dismiss, pause, resume }
}
