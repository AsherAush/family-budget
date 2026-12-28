import SvgIcon from './SvgIcon.jsx'

export default function BanknoteIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="2.5" y="6" width="19" height="12" rx="2"/>
      <circle cx="12" cy="12" r="3"/>
      <path d="M6 9.5h.01"/>
      <path d="M18 14.5h.01"/>
    </SvgIcon>
  )
}
