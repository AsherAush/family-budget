import { THEMES } from '../hooks/useTheme.js'
import Icon from './icons/Icon.jsx'
import Select from './ui/Select.jsx'
import { PickerWrap, PickerIcon } from './ThemePicker.styles.js'

export default function ThemePicker({ theme, onThemeChange }) {
  return (
    <PickerWrap title="עיצוב">
      <PickerIcon><Icon name="palette" /></PickerIcon>
      <Select
        value={theme}
        onChange={onThemeChange}
        options={THEMES.map(([key, label, icon]) => ({ value: key, label, icon }))}
        ariaLabel="בחירת עיצוב"
      />
    </PickerWrap>
  )
}
