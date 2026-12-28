import SvgIcon from './SvgIcon.jsx'

export default function EyeIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/>
      <circle cx="12" cy="12" r="3"/>
    </SvgIcon>
  )
}
