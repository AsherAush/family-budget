import SvgIcon from './SvgIcon.jsx'

export default function ChevronsLeftIcon({ size, className }) {
  return (
    <SvgIcon size={size} className={className}>
      <path d="M11 6.5 6 12l5 5.5" />
      <path d="M18 6.5 13 12l5 5.5" />
    </SvgIcon>
  )
}
