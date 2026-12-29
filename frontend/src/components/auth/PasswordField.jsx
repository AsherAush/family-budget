import { useId, useState } from 'react'
import Icon from '../icons/Icon.jsx'
import { FieldWrap, FieldLabel, InputWrap, PasswordInput, EyeButton } from './PasswordField.styles.js'

/** Password input with label + show/hide eye toggle. */
export default function PasswordField({ label, placeholder, value, onChange,
                                        autoComplete, required = true, disabled }) {
  const [visible, setVisible] = useState(false)
  const id = useId()
  return (
    <FieldWrap>
      {label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
      <InputWrap>
        <PasswordInput id={id} type={visible ? 'text' : 'password'} dir="ltr"
          placeholder={placeholder} value={value} required={required} disabled={disabled}
          autoComplete={autoComplete} onChange={e => onChange(e.target.value)} />
        <EyeButton type="button" disabled={disabled} aria-pressed={visible}
          aria-label={visible ? 'הסתרת סיסמה' : 'הצגת סיסמה'}
          onClick={() => setVisible(v => !v)}>
          <Icon name={visible ? 'eye-off' : 'eye'} size={19} />
        </EyeButton>
      </InputWrap>
    </FieldWrap>
  )
}
