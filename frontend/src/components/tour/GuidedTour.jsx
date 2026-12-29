import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button.jsx'
import { TOUR_STEPS } from './tourSteps.js'
import {
  CardFoot, Dim, Dot, Dots, FootButtons, Spotlight, StepCount,
  TourBackdrop, TourCard,
} from './GuidedTour.styles.js'

const PAD = 8
const GAP = 14
const EDGE = 12
const FIND_TIMEOUT_MS = 2000

/** First visible element matching the selector (desktop/mobile twins). */
function findTarget(selector) {
  if (!selector) return null
  for (const el of document.querySelectorAll(selector)) {
    const rect = el.getBoundingClientRect()
    const style = window.getComputedStyle(el)
    if (rect.width > 0 && rect.height > 0
      && style.display !== 'none' && style.visibility !== 'hidden') return el
  }
  return null
}

const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max))

/** Card position: below the target, else above, else beside it
    (left of the right-hand RTL sidebar), always clamped on-screen. */
function placeCard(rect, cardW, cardH) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  if (!rect) {
    return {
      left: clamp((vw - cardW) / 2, EDGE, vw - cardW - EDGE),
      top: clamp((vh - cardH) / 2, EDGE, vh - cardH - EDGE),
    }
  }
  const centeredLeft = clamp(
    rect.left + rect.width / 2 - cardW / 2, EDGE, vw - cardW - EDGE)
  if (rect.bottom + GAP + cardH <= vh - EDGE) {
    return { left: centeredLeft, top: rect.bottom + GAP }
  }
  if (rect.top - GAP - cardH >= EDGE) {
    return { left: centeredLeft, top: rect.top - GAP - cardH }
  }
  const sideTop = clamp(rect.top, EDGE, vh - cardH - EDGE)
  if (rect.left - GAP - cardW >= EDGE) {
    return { left: rect.left - GAP - cardW, top: sideTop }
  }
  if (rect.right + GAP + cardW <= vw - EDGE) {
    return { left: rect.right + GAP, top: sideTop }
  }
  return { left: centeredLeft, top: clamp(vh - cardH - EDGE, EDGE, vh) }
}

/**
 * Lightweight guided tour (no dependency): navigates page to page,
 * spotlights each step's target with a Hebrew tooltip card
 * (next/back/skip/finish, progress dots). Keyboard: Esc closes,
 * ArrowLeft = next and ArrowRight = back (RTL forward is left).
 * Steps whose target is missing/hidden are skipped gracefully.
 */
export default function GuidedTour({ open, onClose, navigate }) {
  const [index, setIndex] = useState(0)
  const [rect, setRect] = useState(null)
  // Which step `rect` was measured for. The card/spotlight stay
  // hidden until this matches the current step, so a step never
  // flashes centered while its target is still being found/measured.
  const [readyFor, setReadyFor] = useState(-1)
  const [cardSize, setCardSize] = useState({ width: 360, height: 240 })
  const directionRef = useRef(1)
  const targetRef = useRef(null)
  const cardRef = useRef(null)
  const nextRef = useRef(null)
  const returnFocusRef = useRef(null)

  const step = TOUR_STEPS[index]
  const isLast = index === TOUR_STEPS.length - 1

  const close = useCallback(() => onClose(), [onClose])
  const go = useCallback(delta => {
    directionRef.current = delta
    setIndex(current => {
      const next = current + delta
      if (next < 0 || next >= TOUR_STEPS.length) return current
      return next
    })
  }, [])
  const next = useCallback(() => {
    if (isLast) close()
    else go(1)
  }, [isLast, close, go])
  const back = useCallback(() => go(-1), [go])

  // Reset to the first step and remember focus on each open.
  // Layout effect: runs before paint, so a reopened tour never
  // flashes the step it was closed on.
  useLayoutEffect(() => {
    if (!open) return undefined
    directionRef.current = 1
    setIndex(0)
    returnFocusRef.current = document.activeElement
    return () => { returnFocusRef.current?.focus?.({ preventScroll: true }) }
  }, [open ])

  // Navigate to the step's page, wait for its target (lazy chunks),
  // scroll it into view, then measure and only then reveal the card
  // (readyFor). Missing target -> skip onward. Polling on rAF and an
  // instant scroll keep the hidden wait to a frame or two instead
  // of showing a centered card while a smooth scroll settles.
  useEffect(() => {
    if (!open || !step) return undefined
    targetRef.current = null
    if (step.page) navigate(step.page)
    if (!step.target) return undefined

    let cancelled = false
    let frame
    const started = Date.now()
    const attempt = () => {
      if (cancelled) return
      const el = findTarget(step.target)
      if (!el) {
        if (Date.now() - started > FIND_TIMEOUT_MS) {
          if (directionRef.current > 0) next()
          else if (index > 0) back()
          else next()
          return
        }
        frame = requestAnimationFrame(attempt)
        return
      }
      targetRef.current = el
      el.scrollIntoView({ behavior: 'auto', block: 'center' })
      // Double rAF: let the scroll + page layout settle, then
      // measure and reveal in the same commit.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          if (cancelled || !el.isConnected) return
          setRect(el.getBoundingClientRect())
          setReadyFor(index)
        })
      })
    }
    frame = requestAnimationFrame(attempt)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [open, index, step, navigate, next, back])

  // Keep the spotlight glued to the target on scroll/resize/rotate.
  useEffect(() => {
    if (!open) return undefined
    const update = () => {
      const el = targetRef.current
      if (el?.isConnected) setRect(el.getBoundingClientRect())
    }
    window.addEventListener('resize', update)
    window.addEventListener('scroll', update, true)
    return () => {
      window.removeEventListener('resize', update)
      window.removeEventListener('scroll', update, true)
    }
  }, [open ])

  // Measure the card's real size before paint (it stays mounted but
  // transparent while positioning, so it always has layout).
  useLayoutEffect(() => {
    if (!open) return
    const card = cardRef.current
    if (!card) return
    const { offsetWidth: width, offsetHeight: height } = card
    setCardSize(current => (
      current.width === width && current.height === height
        ? current : { width, height }))
  }, [open, index, rect, readyFor])

  const ready = Boolean(step) && (!step.target || readyFor === index)

  useEffect(() => {
    if (open && ready) nextRef.current?.focus({ preventScroll: true })
  }, [open, index, ready])

  // Keyboard: Esc closes; RTL arrows (left = forward, right = back).
  useEffect(() => {
    if (!open) return undefined
    const onKey = e => {
      if (e.key === 'Escape') { e.preventDefault(); close() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); next() }
      else if (e.key === 'ArrowRight') { e.preventDefault(); back() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, close, next, back])

  if (!open || !step) return null

  // Position is computed synchronously during render from the
  // measured rect + card size; until this step is measured the card
  // is transparent and inert — never shown centered as a placeholder
  // (the welcome step has no target and is centered on purpose).
  const pos = placeCard(
    step.target && ready ? rect : null, cardSize.width, cardSize.height)

  return (
    <TourBackdrop>
      {step.target && ready && rect ? (
        <Spotlight
          aria-hidden="true"
          style={{
            top: rect.top - PAD,
            left: rect.left - PAD,
            width: rect.width + PAD * 2,
            height: rect.height + PAD * 2,
          }}
        />
      ) : <Dim aria-hidden="true" />}
      <TourCard
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-hidden={!ready}
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        style={{
          top: pos.top,
          left: pos.left,
          opacity: ready ? 1 : 0,
          pointerEvents: ready ? 'auto' : 'none',
        }}
      >
        <h2 id="tour-title">{step.title}</h2>
        <p id="tour-body">{step.body}</p>
        <CardFoot>
          <div>
            <Dots aria-hidden="true">
              {TOUR_STEPS.map((s, i) => (
                <Dot key={s.title} $active={i === index} />
              ))}
            </Dots>
            <StepCount>שלב {index + 1} מתוך {TOUR_STEPS.length}</StepCount>
          </div>
          <FootButtons>
            {!isLast && (
              <Button type="button" $variant="ghost" $size="sm" onClick={close}>
                דלג
              </Button>
            )}
            {index > 0 && (
              <Button type="button" $size="sm" onClick={back}>הקודם</Button>
            )}
            <Button
              type="button"
              ref={nextRef}
              $variant="primary"
              $size="sm"
              onClick={next}
            >
              {isLast ? 'סיום' : 'הבא'}
            </Button>
          </FootButtons>
        </CardFoot>
      </TourCard>
    </TourBackdrop>
  )
}
