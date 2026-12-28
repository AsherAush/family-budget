import { useEffect, useRef, useState } from 'react'
import styled, { keyframes } from 'styled-components'
import Icon from '../icons/Icon.jsx'

const Wrap = styled.div`position: relative; min-width: 0; z-index: ${({$open})=>$open ? 200 : 'auto'};`
const Trigger = styled.button`
  .icon { margin: 0 !important; }
  width: 100%; display: flex; align-items: center; gap: 8px; text-align: start;
  background: ${({theme})=>theme.inputBg}; border: 1px solid ${({theme})=>theme.border};
  border-radius: 12px; padding: 10px 14px; line-height: 1.45; cursor: pointer;
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
  &:hover { border-color: color-mix(in srgb, ${({theme})=>theme.muted} 55%, transparent);
    background: ${({theme})=>theme.inputBg}; }
  ${({$open, theme}) => $open && `border-color: ${theme.accent};
    box-shadow: 0 0 0 3px ${theme.accentSoft};`}
  &:disabled { opacity: .55; cursor: not-allowed; }
`
const Label = styled.span`flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  color: ${({theme,$placeholder})=>$placeholder ? theme.muted : theme.text};`
const Chevron = styled.span`display: inline-flex; color: ${({theme})=>theme.muted};
  transition: transform .18s ease; transform: rotate(${({$open})=>$open ? 180 : 0}deg);
  .icon { margin: 0 !important; }`
const pop = keyframes`from { opacity: 0; transform: translateY(-4px) scale(.99); }
  to { opacity: 1; transform: none; }`
const List = styled.ul`
  position: absolute; top: calc(100% + 6px); inset-inline: 0; z-index: 300;
  list-style: none; padding: 6px; margin: 0; max-height: 280px; overflow-y: auto;
  background: ${({theme})=>theme.panel}; border: 1px solid ${({theme})=>theme.border};
  border-radius: 14px; animation: ${pop} .16s ease both; transform-origin: top center;
  box-shadow: 0 12px 32px ${({theme})=>theme.shadow}, 0 2px 8px ${({theme})=>theme.shadow};
`
const Item = styled.li`
  display: flex; align-items: center; gap: 8px; padding: 9px 12px; border-radius: 9px;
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
  const wrapRef = useRef(null)
  const selectedIndex = options.findIndex(o => String(o.value) === String(value))
  const selected = options[selectedIndex]

  useEffect(() => {
    if (!open) return
    setHighlight(selectedIndex >= 0 ? selectedIndex : 0)
    const onDoc = e => { if (!wrapRef.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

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
    <Wrap ref={wrapRef} $open={open}>
      <Trigger type="button" id={id} disabled={disabled} $open={open}
        aria-haspopup="listbox" aria-expanded={open} aria-label={ariaLabel}
        onClick={() => !disabled && setOpen(o => !o)} onKeyDown={onKeyDown}>
        {selected?.color && <ColorDot $color={selected.color} />}
        {selected?.icon && <Icon name={selected.icon} size={17} />}
        <Label $placeholder={!selected}>{selected ? selected.label : placeholder}</Label>
        <Chevron $open={open}><Icon name="chevron-down" size={17} /></Chevron>
      </Trigger>
      {open && (
        <List role="listbox" aria-label={ariaLabel}>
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
        </List>
      )}
    </Wrap>
  )
}
