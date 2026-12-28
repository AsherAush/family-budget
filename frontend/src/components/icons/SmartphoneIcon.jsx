import SvgIcon from './SvgIcon.jsx'

export default function SmartphoneIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="7" y="2.5" width="10" height="19" rx="2"/>
      <path d="M11 18.5h2"/>
    </SvgIcon>
  )
}
