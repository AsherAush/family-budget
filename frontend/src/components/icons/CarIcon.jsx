import SvgIcon from './SvgIcon.jsx'

export default function CarIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M5 15l1.6-5A2 2 0 0 1 8.5 8.5h7a2 2 0 0 1 1.9 1.5L19 15"/>
      <path d="M3 15h18v4h-2.2"/>
      <path d="M3 19h2.2"/>
      <path d="M9.5 19h5"/>
      <circle cx="7.3" cy="19" r="1.9"/>
      <circle cx="16.7" cy="19" r="1.9"/>
    </SvgIcon>
  )
}
