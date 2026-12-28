import SvgIcon from './SvgIcon.jsx'

export default function SunIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <circle cx="12" cy="12" r="4"/>
      <path d="M12 2.5v2.5"/>
      <path d="M12 19v2.5"/>
      <path d="M2.5 12H5"/>
      <path d="M19 12h2.5"/>
      <path d="M5 5l1.8 1.8"/>
      <path d="M17.2 17.2 19 19"/>
      <path d="M19 5l-1.8 1.8"/>
      <path d="M6.8 17.2 5 19"/>
    </SvgIcon>
  )
}
