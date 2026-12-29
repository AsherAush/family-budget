export const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']

export const fmt = n => ((n||0) < 0 ? '-₪' : '₪') + Math.abs(Math.round(n || 0)).toLocaleString('he-IL')
/** Compact axis/bar label: ₪950 / ₪12.5K / -₪3K (full fmt elsewhere). */
export const fmtCompact = n => {
  const abs = Math.abs(n || 0)
  if (abs < 1000) return fmt(n)
  const k = (abs / 1000).toFixed(1).replace(/\.0$/, '')
  return `${n < 0 ? '-₪' : '₪'}${k}K`
}
export const percent = (part, total, digits = 1) =>
  total ? (part / total * 100).toFixed(digits) : 0
export const today = () => { const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') }
export const thisMonth = () => today().slice(0, 7)

/**
 * ISO date inside the viewed month ("YYYY-MM"), keeping today's
 * day-of-month where possible and clamping to the month's last day
 * (e.g. viewing February on the 31st defaults to Feb 28/29).
 * Falls back to today when no valid month is given.
 */
export const dateInMonth = (month, day = new Date().getDate()) => {
  const match = /^(\d{4})-(\d{2})$/.exec(month || '')
  if (!match) return today()
  const year = Number(match[1])
  const monthIndex = Number(match[2]) - 1
  if (monthIndex < 0 || monthIndex > 11) return today()
  const lastDay = new Date(year, monthIndex + 1, 0).getDate()
  const clamped = Math.min(Math.max(day, 1), lastDay)
  return year + '-' + String(monthIndex + 1).padStart(2, '0') +
    '-' + String(clamped).padStart(2, '0')
}

export const shiftMonth = (m, d) => {
  const [y, mo] = m.split('-').map(Number)
  const dt = new Date(y, mo - 1 + d, 1)
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0')
}

export const monthLabel = m => {
  const [y, mo] = m.split('-').map(Number)
  return MONTHS[mo - 1] + ' ' + y
}

/**
 * Human Hebrew date for an ISO date ("2026-12-29" -> "29 בדצמבר",
 * with the year appended when it is not the current year, or always
 * with { year: true }). Falls back to the raw value when unparsable,
 * so a malformed date is shown rather than hidden.
 */
export const formatDate = (iso, { year = false } = {}) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '')
  if (!match) return iso || ''
  const [, y, mo, d] = match
  const monthIndex = Number(mo) - 1
  if (monthIndex < 0 || monthIndex > 11) return iso
  const base = Number(d) + ' ב' + MONTHS[monthIndex]
  return year || Number(y) !== new Date().getFullYear() ? base + ' ' + y : base
}
