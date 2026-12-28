export const MONTHS = ['ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני', 'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר']

export const fmt = n => ((n||0) < 0 ? '-₪' : '₪') + Math.abs(Math.round(n || 0)).toLocaleString('he-IL')
export const percent = (part, total, digits = 1) =>
  total ? (part / total * 100).toFixed(digits) : 0
export const today = () => { const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0') }
export const thisMonth = () => today().slice(0, 7)

export const shiftMonth = (m, d) => {
  const [y, mo] = m.split('-').map(Number)
  const dt = new Date(y, mo - 1 + d, 1)
  return dt.getFullYear() + '-' + String(dt.getMonth() + 1).padStart(2, '0')
}

export const monthLabel = m => {
  const [y, mo] = m.split('-').map(Number)
  return MONTHS[mo - 1] + ' ' + y
}
