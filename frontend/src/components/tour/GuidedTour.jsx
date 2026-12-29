import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Button } from '../ui/Button.jsx'
import { TOUR_STEPS } from './tourSteps.js'
import {
  CardFoot, Dot, Dots, FootButtons, Spotlight, StepCount,
  TourBackdrop, TourCard,
} from './GuidedTour.styles.js'

const PAD = 8
const FIND_TIMEOUT_MS = 1500
const STABLE_DEADLINE_MS = 700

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

/**
 * Spotlight box for a target rect, clamped to the viewport.
 * Page-sized targets (whole page stacks, the full-height sidebar)
 * highlight only their visible top slice instead of a box taller
 * than the screen, which forced a scroll jump on every step.
 */
function spotlightBox(rect) {
  const vw = window.innerWidth
  const vh = window.innerHeight
  const top = Math.max(rect.top - PAD, 4)
  const left = Math.max(rect.left - PAD, 4)
  const maxHeight = Math.min(vh * 0.62, vh - top - 4)
  return {
    top,
    left,
    width: Math.min(rect.width + PAD * 2, vw - left - 4),
    height: Math.max(Math.min(rect.height + PAD * 2, maxHeight), 24),
  }
}

const sameRect = (a, b) => a && b
  && Math.abs(a.top - b.top) < 1 && Math.abs(a.left - b.left) < 1
  && Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1

/**
 * Guided tour, stability-first redesign:
 * - The card is anchored (bottom-center, or top-center when the
 *   target sits low) and NEVER moves between steps except that one
 *   flip, so there is no per-step card jump. It is always visible
 *   and clickable: next/back/skip work even while a target is
 *   still loading, so the tour can never get stuck behind an
 *   invisible card.
 * - No scrollIntoView('center') per step (that yanked the whole
 *   page around even for already-visible sidebar targets). We
 *   scroll only when the target is completely off-screen, once,
 *   instantly, before the spotlight shows.
 * - Navigation only when the step's page actually differs
 *   (navigate() scrolls to top, which jumped same-page steps).
 * - The dim layer is constant; only the spotlight fades/moves,
 *   after the target rect is stable for two frames (lazy chunk +
 *   data layout shifts used to move it after measuring).
 * - Missing target: after a short timeout the step simply shows
 *   without a spotlight (card stays), instead of auto-skipping or
 *   hanging. Household step with one household skips immediately
 *   via data-tour absence handled by the same timeout path.
 * Keyboard: Esc closes, ArrowLeft = next, ArrowRight = back (RTL).
 */
export default function GuidedTour({ open, onClose, navigate, currentPage }) {
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState(null)
  const [cardAtTop, setCardAtTop] = useState(false)
  const directionRef = useRef(1)
  const pageRef = useRef(currentPage)
  pageRef.current = currentPage
  const nextRef = useRef(null)
  const returnFocusRef = useRef(null)

  const step = TOUR_STEPS[index]
  const isLast = index === TOUR_STEPS.length - 1

  const close = useCallback(() => onClose(), [onClose])
  const go = useCallback(delta => {
    directionRef.current = delta
    setIndex(current => {
      const nextIndex = current + delta
      return nextIndex < 0 || nextIndex >= TOUR_STEPS.length
        ? current : nextIndex
    })
  }, [])
  const next = useCallback(() => {
    if (isLast) close()
    else go(1)
  }, [isLast, close, go])
  const back = useCallback(() => go(-1), [go])

  useLayoutEffect(() => {
    if (!open) return undefined
    setIndex(0)
    setBox(null)
    returnFocusRef.current = document.activeElement
    return () => { returnFocusRef.current?.focus?.({ preventScroll: true }) }
  }, [open ])

  // Find + measure the step target; reveal only the spotlight when
  // ready. The card itself is independent and always usable.
  useEffect(() => {
    if (!open || !step) return undefined
    setBox(null)
    if (step.page && step.page !== pageRef.current) navigate(step.page)
    if (!step.target) { setCardAtTop(false); return undefined }

    let cancelled = false
    let frame
    const started = Date.now()
    let lastRect = null
    let stableFrames = 0
    let scrolled = false

    const attempt = () => {
      if (cancelled) return
      const el = findTarget(step.target)
      if (!el) {
        if (Date.now() - started > FIND_TIMEOUT_MS) {
          // Optional step (household switcher, single household):
          // skip it. Otherwise fallback: card without spotlight.
          if (step.optional) go(directionRef.current)
          return
        }
        frame = requestAnimationFrame(attempt)
        return
      }
      let rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      // Scroll only if completely off-screen, once, instantly.
      if (!scrolled && (rect.bottom < 0 || rect.top > vh)) {
        scrolled = true
        el.scrollIntoView({ behavior: 'auto', block: 'start' })
        frame = requestAnimationFrame(attempt)
        return
      }
      // Wait for layout to settle (lazy page, data arriving):
      // same rect two frames running, or the deadline passes.
      if (sameRect(rect, lastRect)) stableFrames += 1
      else { stableFrames = 0; lastRect = rect }
      if (stableFrames < 2 && Date.now() - started < STABLE_DEADLINE_MS) {
        frame = requestAnimationFrame(attempt)
        return
      }
      rect = el.getBoundingClientRect()
      if (cancelled || !el.isConnected) return
      setBox(spotlightBox(rect))
      // Card flips to the top only when the target occupies the
      // lower part of the screen (mobile bottom nav / add button).
      setCardAtTop(rect.top > vh * 0.55)
    }
    frame = requestAnimationFrame(attempt)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [open, index, step, navigate, go])

  // Keep the spotlight glued on resize/rotate only. No scroll
  // listener: the backdrop blocks user scrolling, and a capture
  // scroll listener re-rendered on every scroll tick, which made
  // the highlight chase/jitter.
  useEffect(() => {
    if (!open || !step?.target) return undefined
    let frame
    const update = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        const el = findTarget(step.target)
        if (el) setBox(spotlightBox(el.getBoundingClientRect()))
      })
    }
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('resize', update)
      cancelAnimationFrame(frame)
    }
  }, [open, step])

  useEffect(() => {
    if (open) nextRef.current?.focus({ preventScroll: true })
  }, [open, index])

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

  return (
    <TourBackdrop
      $dim={!step.target}
      onWheel={e => e.preventDefault()}
      onTouchMove={e => e.preventDefault()}
    >
      {box && (
        <Spotlight
          aria-hidden="true"
          style={{
            top: box.top, left: box.left,
            width: box.width, height: box.height,
          }}
        />
      )}
      <TourCard
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        aria-describedby="tour-body"
        style={cardAtTop
          ? { top: 16, bottom: 'auto' }
          : { bottom: 16, top: 'auto' }}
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
