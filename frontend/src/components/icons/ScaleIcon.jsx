import SvgIcon from './SvgIcon.jsx'

export default function ScaleIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M12 3v18"/>
      <path d="M8 21h8"/>
      <path d="M5 7h14"/>
      <path d="M5 7 2.8 13a2.8 2.8 0 0 0 4.4 0Z"/>
      <path d="M19 7l-2.2 6a2.8 2.8 0 0 0 4.4 0Z"/>
      <circle cx="12" cy="5" r="1.6"/>
    </SvgIcon>
  )
}
