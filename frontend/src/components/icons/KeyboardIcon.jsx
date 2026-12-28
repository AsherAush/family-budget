import SvgIcon from './SvgIcon.jsx'

export default function KeyboardIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="2.5" y="6" width="19" height="12" rx="2"/>
      <path d="M6 9.5h.01"/>
      <path d="M10 9.5h.01"/>
      <path d="M14 9.5h.01"/>
      <path d="M18 9.5h.01"/>
      <path d="M6 12.5h.01"/>
      <path d="M18 12.5h.01"/>
      <path d="M7 15.5h10"/>
    </SvgIcon>
  )
}
