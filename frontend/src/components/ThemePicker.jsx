import { THEMES } from '../hooks/useTheme.js'
import Icon from './icons/Icon.jsx'

export default function ThemePicker({ theme, onThemeChange }) {
  return (
    <label className="theme-picker" title="עיצוב">
      <span><Icon name="palette" /></span>
      <select value={theme} onChange={e => onThemeChange(e.target.value)} aria-label="בחירת עיצוב">
        {THEMES.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
    </label>
  )
}
