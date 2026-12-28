import SvgIcon from './SvgIcon.jsx'

export default function BriefcaseIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <rect x="3" y="8" width="18" height="12" rx="2"/>
      <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>
      <path d="M3 13h18"/>
    </SvgIcon>
  )
}
