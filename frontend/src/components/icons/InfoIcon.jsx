import SvgIcon from './SvgIcon.jsx'

export default function InfoIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="12" cy="12" r="9"/>
      <path d="M12 11v5"/>
      <path d="M12 8h.01"/>
    </SvgIcon>
  )
}
