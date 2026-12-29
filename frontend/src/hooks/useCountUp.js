import { useEffect, useRef, useState } from 'react'

/** Animated number: eases from previous value to target.
    prefers-reduced-motion (checked in JS, live) jumps straight there. */
export function useCountUp(target, duration = 700) {
  const [value, setValue] = useState(target || 0)
  const prev = useRef(target || 0)
  useEffect(() => {
    const from = prev.current, to = target || 0
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (from === to || reduced) { prev.current = to; setValue(to); return }
    let raf
    const start = performance.now()
    const tick = now => {
      const t = Math.min((now - start) / duration, 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setValue(from + (to - from) * eased)
      if (t < 1) raf = requestAnimationFrame(tick)
      else prev.current = to
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  return value
}
