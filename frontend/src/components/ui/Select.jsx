import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import styled, { keyframes } from 'styled-components'
import Icon from '../icons/Icon.jsx'

const Wrap = styled.div`position: relative; min-width: 0;`
const Trigger = styled.button`
  .icon { margin: 0 !important; }
  width: 100%; display: flex; align-items: center; gap: 8px; text-align: start;
  background: ${({theme})=>theme.inputBg}; border: 1px solid ${({theme})=>theme.border};
  border-radius: ${({theme})=>theme.radii.md}; padding: 10px 14px; min-height: 44px; line-height: 1.45; cursor: pointer;
  transition: border-color ${({theme})=>theme.motion.fast} ${({theme})=>theme.motion.easing}, box-shadow ${({theme})=>theme.motion.fast} ${({theme})=>theme.motion.easing}, background ${({theme})=>theme.motion.fast} ${({theme})=>theme.motion.easing};
  &:hover { border-color: color-mix(in srgb, ${({theme})=>theme.muted} 55%, transparent);
    background: ${({theme})=>theme.inputBg}; }
  &:focus-visible { outline: none;
    border-color: color-mix(in srgb, ${({theme})=>theme.accent} 65%, ${({theme})=>theme.border});
    box-shadow: 0 0 0 3px color-mix(in srgb, ${({theme})=>theme.accent} 16%, transparent); }
  ${({$open, theme}) => $open && `border-color: color-mix(in srgb, ${theme.accent} 65%, ${theme.border});
    box-shadow: 0 0 0 3px color-mix(in srgb, ${theme.accent} 16%, transparent);`}
  &:disabled { opacity: .55; cursor: not-allowed; }
`
const Label = styled.span`flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: ${({theme,$placeholder})=>$placeholder ? theme.muted : theme.text};`
const Chevron = styled.span`display: inline-flex; color: ${({theme})=>theme.muted};
  transition: transform ${({theme})=>theme.motion.base} ${({theme})=>theme.motion.easing}; transform: rotate(${({$open})=>$open ? 180 : 0}deg);
  .icon { margin: 0 !important; }`
const pop = keyframes`from { opacity: 0; transform: translateY(-4px) scale(.99); }
  to { opacity: 1; transform: none; }`
const popUp = keyframes`from { opacity: 0; transform: translateY(4px) scale(.99); }
  to { opacity: 1; transform: none; }`
/* Rendered in a portal on document.body (position:fixed) so cards and
   reveal animations can never clip or cover the list. */
const List = styled.ul`
  position: fixed; z-index: ${({theme})=>theme.zIndex.select};
  list-style: none; padding: 6px; margin: 0; max-height: 280px; overflow-y: auto;
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  border-radius: ${({theme})=>theme.radii.lg}; animation: ${({$flip})=>$flip ? popUp : pop} ${({theme})=>theme.motion.base} ${({theme})=>theme.motion.easeOut} both;
  transform-origin: ${({$flip})=>$flip ? 'bottom' : 'top'} center;
  box-shadow: ${({theme})=>theme.shadowMd};
`
const Item = styled.li`
  display: flex; align-items: center; gap: 8px; padding: 9px 12px; border-radius: ${({theme})=>theme.radii.sm};
  cursor: pointer; line-height: 1.45; white-space: nowrap; overflow: hidden;
  color: ${({theme,$selected})=>$selected ? theme.accent : theme.text};
  font-weight: ${({$selected})=>$selected ? 700 : 500};
  background: ${({theme,$highlighted,$selected}) =>
    $highlighted ? theme.hover : $selected ? theme.accentSoft : 'transparent'};
  .icon { margin: 0 !important; flex: none; }
`
const ItemLabel = styled.span`flex: 1; overflow: hidden; text-overflow: ellipsis;`
const ColorDot = styled.i`width: 10px; height: 10px; border-radius: 3px; flex: none;
  background: ${({$color})=>$color};`

/**
 * Custom dropdown (replaces native <select>).
 * options: [{ value, label, icon?, color? }]; onChange(value).
 * Keyboard: arrows move, Enter/Space choose, Esc close, Home/End jump.
 */
export default function Select({ value, onChange, options, placeholder = 'בחר…',
                                 ariaLabel, disabled, id }) {
  const [open, setOpen] = useState(false)
  const [highlight, setHighlight] = useState(0)
  const [pos, setPos] = useState(null)
  const wrapRef = useRef(null)
  const listRef = useRef(null)
  const selectedIndex = options.findIndex(o => String(o.value) === String(value))
  const selected = options[selectedIndex]

  // Position the portal list from the trigger rect; flip up near the
  // viewport bottom; keep it glued on scroll (any scroller) and resize.
  useLayoutEffect(() => {
    if (!open) { setPos(null); return }
    const update = () => {
      const rect = wrapRef.current?.getBoundingClientRect()
      if (!rect) return
      const listHeight = Math.min(280, options.length * 42 + 14)
      const below = window.innerHeight - rect.bottom
      const flip = below < listHeight + 12 && rect.top > below
      setPos({
        flip,
        left: rect.left,
        width: rect.width,
        top: flip ? Math.max(8, rect.top - listHeight - 6) : rect.bottom + 6,
        maxHeight: Math.max(140, (flip ? rect.top : below) - 14),
      })
    }
    update()
    window.addEventListener('scroll', update, true)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, true)
      window.removeEventListener('resize', update)
    }
  }, [open, options.length])

  useEffect(() => {
    if (!open) return
    setHighlight(selectedIndex >= 0 ? selectedIndex : 0)
    const onDoc = e => {
      if (!wrapRef.current?.contains(e.target) && !listRef.current?.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the highlighted option visible while arrowing.
  useEffect(() => {
    listRef.current?.children[highlight]?.scrollIntoView({ block: 'nearest' })
  }, [highlight, open])

  const choose = i => { const o = options[i]; if (o) { onChange(o.value); setOpen(false) } }
  const onKeyDown = e => {
    if (disabled) return
    if (!open && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
      e.preventDefault(); setOpen(true); return
    }
    if (!open) return
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlight(h => Math.min(options.length - 1, h + 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlight(h => Math.max(0, h - 1)) }
    else if (e.key === 'Home') { e.preventDefault(); setHighlight(0) }
    else if (e.key === 'End') { e.preventDefault(); setHighlight(options.length - 1) }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(highlight) }
    else if (e.key === 'Escape' || e.key === 'Tab') setOpen(false)
  }

  return (
    <Wrap ref={wrapRef}>
      <Trigger type="button" id={id} disabled={disabled} $open={open}
        aria-haspopup="listbox" aria-expanded={open}
        aria-label={ariaLabel
          ? ariaLabel + ': ' + (selected ? selected.label : placeholder)
          : undefined}
        onClick={() => !disabled && setOpen(o => !o)} onKeyDown={onKeyDown}>
        {selected?.color && <ColorDot $color={selected.color} />}
        {selected?.icon && <Icon name={selected.icon} size={17} />}
        <Label $placeholder={!selected}>{selected ? selected.label : placeholder}</Label>
        <Chevron $open={open}><Icon name="chevron-down" size={17} /></Chevron>
      </Trigger>
      {open && pos && createPortal(
        <List ref={listRef} role="listbox" aria-label={ariaLabel} $flip={pos.flip}
          style={{ top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}>
          {options.map((o, i) => (
            <Item key={String(o.value)} role="option" aria-selected={i === selectedIndex}
              $selected={i === selectedIndex} $highlighted={i === highlight}
              onMouseEnter={() => setHighlight(i)}
              onMouseDown={e => { e.preventDefault(); choose(i) }}>
              {o.color && <ColorDot $color={o.color} />}
              {o.icon && <Icon name={o.icon} size={17} />}
              <ItemLabel>{o.label}</ItemLabel>
              {i === selectedIndex && <Icon name="check" size={16} />}
            </Item>
          ))}
          {options.length === 0 && <Item $highlighted={false}><ItemLabel>אין אפשרויות</ItemLabel></Item>}
        </List>, document.body)}
    </Wrap>
  )
}
