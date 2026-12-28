import SvgIcon from './SvgIcon.jsx'

export default function SproutIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 21v-8"/>
      <path d="M12 13C12 9 9 6.5 4.5 6.5c0 4.5 2.5 7 7.5 6.5Z"/>
      <path d="M12 11c0-4 3-6.5 7.5-6.5 0 4.5-2.5 7-7.5 6.5Z"/>
      <path d="M5 21h14"/>
    </SvgIcon>
  )
}
