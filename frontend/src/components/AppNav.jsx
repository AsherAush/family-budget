import { useLayoutEffect, useRef, useState } from 'react'
import { PAGES } from '../domain/constants.js'
import Icon from './icons/Icon.jsx'
import {
  Nav, NavPill, NavItem, BottomNav, BottomNavItem, BottomNavIcon, BottomNavLabel,
} from './AppNav.styles.js'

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
      <Nav ref={navRef} aria-label="ניווט ראשי">
        {indicator && <NavPill $left={indicator.left} $width={indicator.width} />}
        {PAGES.map(([key, icon, label]) => (
          <NavItem
            key={key}
            ref={el => (el ? btnRefs.current.set(key, el) : btnRefs.current.delete(key))}
            $active={page === key}
            onClick={() => onPageChange(key)}
            aria-current={page === key ? 'page' : undefined}
          >
            <span><Icon name={icon} /></span> {label}
          </NavItem>
        ))}
      </Nav>
      <BottomNav aria-label="ניווט ראשי תחתון">
        {PAGES.map(([key, icon, label]) => (
          <BottomNavItem
            key={key}
            $active={page === key}
            onClick={() => onPageChange(key)}
            aria-current={page === key ? 'page' : undefined}
          >
            <BottomNavIcon><Icon name={icon} /></BottomNavIcon>
            <BottomNavLabel>{label}</BottomNavLabel>
          </BottomNavItem>
        ))}
      </BottomNav>
    </>
  )
}
