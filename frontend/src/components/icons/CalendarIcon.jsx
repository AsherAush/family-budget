import SvgIcon from './SvgIcon.jsx'

export default function CalendarIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="3" y="5" width="18" height="16" rx="2"/>
      <path d="M3 10h18"/>
      <path d="M8 3v4"/>
      <path d="M16 3v4"/>
    </SvgIcon>
  )
}
