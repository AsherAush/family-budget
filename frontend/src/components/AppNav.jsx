import { useLayoutEffect, useRef, useState } from 'react'
import { PAGES } from '../domain/constants.js'
import Icon from './icons/Icon.jsx'

/**
 * App navigation: animated pill bar on desktop, app-like bottom bar
 * on mobile (CSS decides which is visible). The desktop active pill
 * slides via a measured indicator.
 */
export default function AppNav({ page, onPageChange }) {
  const navRef = useRef(null)
  const btnRefs = useRef(new Map())
  const [indicator, setIndicator] = useState(null)

  useLayoutEffect(() => {
    const measure = () => {
      const btn = btnRefs.current.get(page)
      if (btn) setIndicator({ left: btn.offsetLeft, width: btn.offsetWidth })
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [page])

  return (
    <>
      <nav className="app-nav" ref={navRef} aria-label="ניווט ראשי">
        {indicator && (
          <span className="app-nav-pill" style={{ transform: `translateX(${indicator.left}px)`, width: indicator.width }} />
        )}
        {PAGES.map(([key, icon, label]) => (
          <button
            key={key}
            ref={el => (el ? btnRefs.current.set(key, el) : btnRefs.current.delete(key))}
            className={'app-nav-item' + (page === key ? ' active' : '')}
            onClick={() => onPageChange(key)}
            aria-current={page === key ? 'page' : undefined}
          >
            <span className="app-nav-icon"><Icon name={icon} /></span> {label}
          </button>
        ))}
      </nav>
      <nav className="bottom-nav" aria-label="ניווט ראשי">
        {PAGES.map(([key, icon, label]) => (
          <button
            key={key}
            className={'bottom-nav-item' + (page === key ? ' active' : '')}
            onClick={() => onPageChange(key)}
            aria-current={page === key ? 'page' : undefined}
          >
            <span className="bottom-nav-icon"><Icon name={icon} /></span>
            <span className="bottom-nav-label">{label}</span>
          </button>
        ))}
      </nav>
    </>
  )
}
