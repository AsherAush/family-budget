import { useEffect, useRef, useState } from 'react'
import { MONTHS, monthLabel, shiftMonth, thisMonth } from '../../utils/format.js'
import { isValidYear } from '../../hooks/usePageNavigation.js'
import Icon from '../icons/Icon.jsx'
import {
  Grid, GridButton, LabelButton, Panel, PanelHead, PickerWrap, StepButton,
} from './PeriodPicker.styles.js'

const YEAR_PAGE = 12
const clampYear = year => Math.min(2100, Math.max(2000, year))

/**
 * The one period control for the whole app (audit D), replacing the
 * native input[type=month] and the annual year input.
 * mode="month": value "YYYY-MM", chevrons step a month, the label
 *   opens a Hebrew month grid with a year stepper.
 * mode="year": value a year number, chevrons step a year, the label
 *   opens a year grid paged by 12 (no fetch-per-keystroke input).
 * RTL: previous points right. Keyboard: grid arrows move (left =
 * next in RTL), Home/End jump, PageUp/PageDown page the panel year,
 * Esc closes and returns focus to the label.
 */
export default function PeriodPicker({ mode, value, onChange }) {
  const [open, setOpen] = useState(false)
  const [panelYear, setPanelYear] = useState(0)
  const wrapRef = useRef(null)
  const labelRef = useRef(null)
  const gridRef = useRef(null)

  const isMonth = mode === 'month'
  const label = isMonth ? monthLabel(value) : String(value)
  const currentYear = new Date().getFullYear()

  const openPanel = () => {
    setPanelYear(isMonth
      ? Number(value.slice(0, 4))
      : value - ((value - 2000) % YEAR_PAGE))
    setOpen(true)
  }
  const close = (refocus = false) => {
    setOpen(false)
    if (refocus) labelRef.current?.focus()
  }

  // Focus the selected cell on open; close on outside click.
  useEffect(() => {
    if (!open) return undefined
    gridRef.current
      ?.querySelector('[aria-pressed="true"], [data-grid-item]')
      ?.focus()
    const onDoc = e => {
      if (!wrapRef.current?.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  const step = delta => {
    if (isMonth) onChange(shiftMonth(value, delta))
    else onChange(clampYear(value + delta))
  }
  const atMin = isMonth ? value <= '2000-01' : value <= 2000
  const atMax = isMonth ? value >= '2100-12' : value >= 2100

  const chooseMonth = index => {
    onChange(panelYear + '-' + String(index + 1).padStart(2, '0'))
    close(true)
  }
  const chooseYear = year => {
    onChange(year)
    close(true)
  }

  const onGridKey = e => {
    const items = [...(gridRef.current?.querySelectorAll('[data-grid-item]') || [])]
    const index = items.indexOf(document.activeElement)
    if (e.key === 'Escape') { e.preventDefault(); close(true); return }
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault()
      const delta = (e.key === 'PageDown' ? 1 : -1) * (isMonth ? 1 : YEAR_PAGE)
      setPanelYear(year => clampYear(year + delta))
      return
    }
    if (index < 0) return
    // RTL grid: ArrowLeft moves to the next cell, ArrowRight back.
    const moves = { ArrowLeft: 1, ArrowRight: -1, ArrowDown: 3, ArrowUp: -3 }
    let next = null
    if (e.key in moves) next = index + moves[e.key]
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = items.length - 1
    if (next === null) return
    e.preventDefault()
    items[Math.min(items.length - 1, Math.max(0, next))]?.focus()
  }

  const panelStep = delta =>
    setPanelYear(year => clampYear(year + delta * (isMonth ? 1 : YEAR_PAGE)))

  return (
    <PickerWrap ref={wrapRef} data-tour="period">
      <StepButton
        onClick={() => step(-1)}
        disabled={atMin}
        aria-label={isMonth ? 'חודש קודם' : 'שנה קודמת'}
        title={isMonth ? 'חודש קודם' : 'שנה קודמת'}
      >
        <Icon name="chevron-right" size={20} />
      </StepButton>
      <LabelButton
        ref={labelRef}
        $open={open}
        onClick={() => (open ? close() : openPanel())}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={(isMonth ? 'בחירת חודש, נבחר ' : 'בחירת שנה, נבחרה ') + label}
      >
        {label}
        <Icon name="chevron-down" size={16} />
      </LabelButton>
      <StepButton
        onClick={() => step(1)}
        disabled={atMax}
        aria-label={isMonth ? 'חודש הבא' : 'שנה הבאה'}
        title={isMonth ? 'חודש הבא' : 'שנה הבאה'}
      >
        <Icon name="chevron-left" size={20} />
      </StepButton>

      {open && (
        <Panel
          role="dialog"
          aria-label={isMonth ? 'בחירת חודש' : 'בחירת שנה'}
          onKeyDown={onGridKey}
        >
          <PanelHead>
            <StepButton
              onClick={() => panelStep(-1)}
              disabled={panelYear <= 2000}
              aria-label={isMonth ? 'שנה קודמת' : 'השנים הקודמות'}
            >
              <Icon name="chevron-right" size={18} />
            </StepButton>
            <strong>
              {isMonth ? panelYear : `${panelYear} עד ${Math.min(2100, panelYear + YEAR_PAGE - 1)}`}
            </strong>
            <StepButton
              onClick={() => panelStep(1)}
              disabled={panelYear >= 2100}
              aria-label={isMonth ? 'שנה הבאה' : 'השנים הבאות'}
            >
              <Icon name="chevron-left" size={18} />
            </StepButton>
          </PanelHead>
          <Grid ref={gridRef}>
            {isMonth
              ? MONTHS.map((name, index) => {
                const cell = panelYear + '-' + String(index + 1).padStart(2, '0')
                return (
                  <GridButton
                    key={name}
                    data-grid-item
                    $selected={cell === value}
                    $today={cell === thisMonth()}
                    aria-pressed={cell === value}
                    aria-label={name + ' ' + panelYear +
                      (cell === thisMonth() ? ', החודש הנוכחי' : '')}
                    onClick={() => chooseMonth(index)}
                  >
                    {name}
                  </GridButton>
                )
              })
              : Array.from({ length: YEAR_PAGE }, (_, i) => panelYear + i)
                .filter(isValidYear)
                .map(year => (
                  <GridButton
                    key={year}
                    data-grid-item
                    $selected={year === value}
                    $today={year === currentYear}
                    aria-pressed={year === value}
                    aria-label={String(year) +
                      (year === currentYear ? ', השנה הנוכחית' : '')}
                    onClick={() => chooseYear(year)}
                  >
                    {year}
                  </GridButton>
                ))}
          </Grid>
        </Panel>
      )}
    </PickerWrap>
  )
}
