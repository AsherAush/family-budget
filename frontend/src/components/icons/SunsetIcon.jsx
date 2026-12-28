import SvgIcon from './SvgIcon.jsx'

export default function SunsetIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M6 18a6 6 0 0 1 12 0"/>
      <path d="M12 6V3.5"/>
      <path d="M4.5 10 2.7 8.2"/>
      <path d="M19.5 10l1.8-1.8"/>
      <path d="M2.5 18h19"/>
      <path d="M5 21.5h14"/>
    </SvgIcon>
  )
}
