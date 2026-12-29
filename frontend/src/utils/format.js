export const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']

export const fmt = n => ((n||0) < 0 ? '-₪' : '₪') + Math.abs(Math.round(n || 0)).toLocaleString('he-IL')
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
